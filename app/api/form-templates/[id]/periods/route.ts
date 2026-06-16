import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(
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
        const { name, startDate, endDate, isActive } = body;

        // Check if form template exists
        const template = await prisma.formTemplate.findUnique({
            where: { id },
        });

        if (!template) {
            return new NextResponse("Form template not found", { status: 404 });
        }

        const period = await prisma.periodAssignment.create({
            data: {
                name,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                isActive: isActive !== undefined ? isActive : true,
                formTemplateId: id,
            },
        });

        console.log("Period created successfully:", period.id);
        return NextResponse.json(period);
    } catch (error) {
        console.error("Error creating period:", error);
        return new NextResponse("Internal Error: " + (error instanceof Error ? error.message : "Unknown"), { status: 500 });
    }
}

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

        const periods = await prisma.periodAssignment.findMany({
            where: { formTemplateId: id },
            orderBy: { startDate: 'desc' },
            include: {
                _count: {
                    select: {
                        submissions: true,
                    },
                },
            },
        });

        return NextResponse.json(periods);
    } catch (error) {
        console.error("Error fetching periods:", error);
        return new NextResponse("Internal Error: " + (error instanceof Error ? error.message : "Unknown"), { status: 500 });
    }
}
