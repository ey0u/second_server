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

        const submission = await prisma.submission.findUnique({
            where: { id },
            include: {
                formTemplate: true,
                submittedBy: true
            }
        });
        if (!submission) return new NextResponse("Not Found", { status: 404 });

        // Scenario 1: Admin updating Status
        if (session.user.role === "ADMIN") {
            await prisma.$transaction(async (tx) => {
                if (status) {
                    await tx.submission.update({
                        where: { id },
                        data: { status },
                    });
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
                // Ensure the User is ALLOWED to edit (must be REJECTED)
                if (submission.status !== "REJECTED") {
                    return new NextResponse("Forbidden: Submission is under review or approved", { status: 403 });
                }

                // Fetch field definitions for this template to know their types
                const fields = await prisma.fieldDefinition.findMany({
                    where: {
                        section: {
                            formTemplateId: submission.formTemplateId,
                        },
                    },
                });

                // Map values to EAV format based on types
                const valuesToCreate = Object.entries(data).map(([fieldId, val]) => {
                    const field = fields.find((f) => f.id === fieldId);
                    const type = field?.type;

                    let valueNumeric = null;
                    let valueBoolean = null;
                    let valueText = null;

                    if (val !== undefined && val !== null && val !== "") {
                        if (type === "NUMBER" || type === "DECIMAL" || type === "PERCENTAGE") {
                            valueNumeric = Number(val);
                        } else if (type === "BOOLEAN") {
                            valueBoolean = typeof val === "boolean" ? val : val === "true";
                        } else {
                            valueText = String(val);
                        }
                    }

                    return {
                        fieldId,
                        valueText,
                        valueNumeric,
                        valueBoolean,
                    };
                }).filter(v => v.valueText !== null || v.valueNumeric !== null || v.valueBoolean !== null);

                // Update within a transaction: delete old values, create new values, update status to SUBMITTED
                await prisma.$transaction(async (tx) => {
                    await tx.submissionValue.deleteMany({
                        where: { submissionId: id }
                    });

                    await tx.submission.update({
                        where: { id },
                        data: {
                            status: "SUBMITTED",
                            values: {
                                create: valuesToCreate
                            }
                        }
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
