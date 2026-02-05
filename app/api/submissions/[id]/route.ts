import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { flattenSubmissionToFormResponses, deleteFormResponses } from "@/lib/flatten-responses";
import { Prisma } from "@prisma/client";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await getServerSession(authOptions);
    const { id } = await params;

    if (!session) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const body = await req.json();
        const { status, message, data } = body;
        // 'data' presence implies an update from the Rep. 
        // 'status' implies an update from Admin (or Rep resetting to PENDING).

        const submission = await prisma.submission.findUnique({
            where: { id },
            include: {
                form: true,
                submittedBy: true
            }
        });
        if (!submission) return new NextResponse("Not Found", { status: 404 });

        // Scenario 1: Admin updating Status
        if (session.user.role === "ADMIN") {
            await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
                if (status) {
                    // Update submission status
                    await tx.submission.update({
                        where: { id },
                        data: { status },
                    });

                    // If APPROVED, flatten responses to FormResponse table for BI
                    if (status === "APPROVED") {
                        // Delete any existing flattened responses (in case of re-approval)
                        await tx.formResponse.deleteMany({
                            where: { submissionId: id }
                        });

                        // Flatten the JSON data into relational records
                        const formSchema = submission.form.schema as any[];
                        const submissionData = submission.data as Record<string, any>;

                        const responses: any[] = [];

                        for (const field of formSchema) {
                            const fieldValue = submissionData[field.id];

                            if (fieldValue === undefined || fieldValue === null) continue;

                            // Handle grid/table data
                            if (field.type === "grid" && Array.isArray(fieldValue)) {
                                fieldValue.forEach((row: Record<string, any>, rowIndex: number) => {
                                    if (!field.columns) return;

                                    field.columns.forEach((column: any) => {
                                        const cellValue = row[column.id];
                                        if (cellValue === undefined || cellValue === null) return;

                                        responses.push({
                                            submissionId: id,
                                            formId: submission.formId,
                                            userId: submission.submittedById,
                                            region: submission.submittedBy.region,
                                            fieldId: field.id,
                                            fieldLabel: field.label,
                                            fieldType: "grid",
                                            rowIndex,
                                            columnId: column.id,
                                            columnLabel: column.label,
                                            textValue: column.type === "text" ? String(cellValue) : null,
                                            numericValue: column.type === "number" ? parseFloat(cellValue) : null,
                                            dateValue: column.type === "date" ? new Date(cellValue) : null,
                                            submittedAt: submission.submittedAt,
                                        });
                                    });
                                });
                            } else {
                                // Simple field types
                                const response: any = {
                                    submissionId: id,
                                    formId: submission.formId,
                                    userId: submission.submittedById,
                                    region: submission.submittedBy.region,
                                    fieldId: field.id,
                                    fieldLabel: field.label,
                                    fieldType: field.type,
                                    submittedAt: submission.submittedAt,
                                };

                                // Store value in appropriate column
                                switch (field.type) {
                                    case "number":
                                        response.numericValue = parseFloat(fieldValue);
                                        break;
                                    case "date":
                                        response.dateValue = new Date(fieldValue);
                                        break;
                                    default: // text, select
                                        response.textValue = String(fieldValue);
                                }

                                responses.push(response);
                            }
                        }

                        // Batch insert all flattened responses
                        if (responses.length > 0) {
                            await tx.formResponse.createMany({
                                data: responses,
                            });
                        }
                    } else if (status === "REQUEST_CHANGES") {
                        // If requesting changes, delete flattened responses
                        await tx.formResponse.deleteMany({
                            where: { submissionId: id }
                        });
                    }
                }

                if (message) {
                    await tx.comment.create({
                        data: {
                            submissionId: id,
                            authorId: session.user.id,
                            message,
                        }
                    });
                }
            });
            return NextResponse.json({ success: true });
        }

        // Scenario 2: Representative Updating Data (Resubmission)
        if (session.user.id === submission.submittedById) {
            if (data) {
                // Ensure the User is ALLOWED to edit (must be REQUEST_CHANGES or REJECTED)
                if (!["REQUEST_CHANGES", "REJECTED"].includes(submission.status)) {
                    return new NextResponse("Forbidden: Submission is under review", { status: 403 });
                }

                // Representative is updating the form content
                await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
                    await tx.submission.update({
                        where: { id },
                        data: {
                            data: data,
                            status: "PENDING", // Reset status to PENDING so Admin can approve
                        }
                    });

                    // Delete flattened responses since submission is being modified
                    await tx.formResponse.deleteMany({
                        where: { submissionId: id }
                    });
                });
                return NextResponse.json({ success: true });
            }
        }

        return new NextResponse("Forbidden", { status: 403 });

    } catch (error) {
        console.error("Error updating submission:", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
