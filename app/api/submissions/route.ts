import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const body = await req.json();
        const { formId, periodAssignmentId, data } = body; // formId is formTemplateId

        if (!formId || !periodAssignmentId || !data) {
            return new NextResponse("Missing required fields", { status: 400 });
        }

        // Verify period assignment is active
        const period = await prisma.periodAssignment.findUnique({
            where: { id: periodAssignmentId },
        });

        if (!period) {
            return new NextResponse("Period assignment not found", { status: 404 });
        }

        // Check if user already submitted for this period
        const existingSubmission = await prisma.submission.findFirst({
            where: {
                formTemplateId: formId,
                periodAssignmentId,
                submittedById: session.user.id,
            },
        });

        if (existingSubmission) {
            return new NextResponse("You have already submitted a report for this period", { status: 400 });
        }

        // Fetch field definitions for this template to know their types
        const fields = await prisma.fieldDefinition.findMany({
            where: {
                section: {
                    formTemplateId: formId,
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

        const submission = await prisma.submission.create({
            data: {
                formTemplateId: formId,
                periodAssignmentId,
                submittedById: session.user.id,
                status: "SUBMITTED",
                values: {
                    create: valuesToCreate,
                },
            },
        });

        return NextResponse.json(submission);
    } catch (error) {
        console.error("Error submitting form:", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const formId = searchParams.get("formId"); // representing formTemplateId
        const limit = searchParams.get("limit");

        const where: any = {};
        
        if (formId) {
            where.formTemplateId = formId;
        }

        if (session.user.role === "REPRESENTATIVE") {
            where.submittedById = session.user.id;
        }

        const queryOptions: any = {
            where,
            include: { 
                formTemplate: {
                    select: {
                        id: true,
                        name: true,
                    }
                },
                submittedBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        region: true
                    }
                },
                periodAssignment: {
                    select: {
                        id: true,
                        name: true,
                        startDate: true,
                        endDate: true,
                    }
                }
            },
            orderBy: { createdAt: "desc" },
        };

        if (limit) {
            queryOptions.take = parseInt(limit, 10);
        }

        const submissions = await prisma.submission.findMany(queryOptions);

        // Map submissions to match frontend expectation (substituting formTemplate for form)
        const mappedSubmissions = submissions.map((sub: any) => ({
            ...sub,
            form: {
                id: sub.formTemplate.id,
                title: sub.formTemplate.name,
            },
            submittedAt: sub.createdAt,
        }));

        return NextResponse.json(mappedSubmissions);
    } catch (error) {
        console.error("Error fetching submissions:", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}