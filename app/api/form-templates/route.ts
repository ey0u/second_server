import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const body = await req.json();
        const { name, description, sections } = body;

        console.log("Creating form template with:", { name, sections: sections?.length });

        const formTemplate = await prisma.formTemplate.create({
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
            },
        });

        console.log("Form template created successfully:", formTemplate.id);
        return NextResponse.json(formTemplate);
    } catch (error) {
        console.error("Error creating form template:", error);
        return new NextResponse("Internal Error: " + (error instanceof Error ? error.message : "Unknown"), { status: 500 });
    }
}

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const formTemplates = await prisma.formTemplate.findMany({
            orderBy: { createdAt: "desc" },
            include: {
                _count: {
                    select: {
                        submissions: true,
                        sections: true,
                        periods: true,
                    },
                },
                sections: {
                    include: {
                        _count: {
                            select: {
                                fields: true,
                            },
                        },
                    },
                    orderBy: { order: 'asc' },
                },
                periods: {
                    orderBy: { startDate: 'desc' },
                },
            },
        });

        return NextResponse.json(formTemplates);
    } catch (error) {
        console.error("Error fetching form templates:", error);
        return new NextResponse("Internal Error: " + (error instanceof Error ? error.message : "Unknown"), { status: 500 });
    }
}
