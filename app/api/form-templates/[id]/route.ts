import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const { id } = await params;

        const formTemplate = await prisma.formTemplate.findUnique({
            where: { id },
            include: {
                sections: {
                    include: {
                        fields: {
                            orderBy: { order: 'asc' },
                        },
                    },
                    orderBy: { order: 'asc' },
                },
                periods: {
                    orderBy: { startDate: 'asc' },
                },
                _count: {
                    select: {
                        submissions: true,
                    },
                },
            },
        });

        if (!formTemplate) {
            return new NextResponse("Form template not found", { status: 404 });
        }

        return NextResponse.json(formTemplate);
    } catch (error) {
        console.error("Error fetching form template:", error);
        return new NextResponse("Internal Error: " + (error instanceof Error ? error.message : "Unknown"), { status: 500 });
    }
}

export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const { id } = await params;
        const body = await req.json();
        const { name, description, sections } = body;

        // Check if form template has submissions
        const existingTemplate = await prisma.formTemplate.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        submissions: true,
                    },
                },
            },
        });

        if (!existingTemplate) {
            return new NextResponse("Form template not found", { status: 404 });
        }

        if (existingTemplate._count.submissions > 0) {
            return NextResponse.json(
                { error: "Form template has submissions and cannot be edited", submissionCount: existingTemplate._count.submissions },
                { status: 403 }
            );
        }

        // Delete existing sections
        await prisma.$transaction([
            prisma.fieldDefinition.deleteMany({
                where: {
                    section: {
                        formTemplateId: id,
                    },
                },
            }),
            prisma.section.deleteMany({
                where: { formTemplateId: id },
            }),
        ]);

        // Update form template with new sections
        const updatedTemplate = await prisma.formTemplate.update({
            where: { id },
            data: {
                name,
                description: description || null,
                sections: {
                    create: sections?.map((section: any, index: number) => ({
                        title: section.title,
                        description: section.description || null,
                        order: index,
                        fields: {
                            create: section.fields?.map((field: any, fieldIndex: number) => ({
                                label: field.label,
                                key: field.key,
                                type: field.type,
                                isRequired: field.isRequired || false,
                                order: fieldIndex,
                            })) || [],
                        },
                    })) || [],
                },
            },
            include: {
                sections: {
                    include: {
                        fields: true,
                    },
                    orderBy: { order: 'asc' },
                },
                periods: {
                    orderBy: { startDate: 'desc' },
                },
            },
        });

        console.log("Form template updated successfully:", updatedTemplate.id);
        return NextResponse.json(updatedTemplate);
    } catch (error) {
        console.error("Error updating form template:", error);
        return new NextResponse("Internal Error: " + (error instanceof Error ? error.message : "Unknown"), { status: 500 });
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const { id } = await params;

        // Check if form template has submissions
        const existingTemplate = await prisma.formTemplate.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        submissions: true,
                    },
                },
            },
        });

        if (!existingTemplate) {
            return new NextResponse("Form template not found", { status: 404 });
        }

        if (existingTemplate._count.submissions > 0) {
            return NextResponse.json(
                { error: "Form template has submissions and cannot be deleted", submissionCount: existingTemplate._count.submissions },
                { status: 403 }
            );
        }

        await prisma.formTemplate.delete({
            where: { id },
        });

        console.log("Form template deleted successfully:", id);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting form template:", error);
        return new NextResponse("Internal Error: " + (error instanceof Error ? error.message : "Unknown"), { status: 500 });
    }
}
