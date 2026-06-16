import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string; periodId: string }> }
) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const { periodId } = await params;

        const period = await prisma.periodAssignment.findUnique({
            where: { id: periodId },
            include: {
                _count: {
                    select: {
                        submissions: true,
                    },
                },
            },
        });

        if (!period) {
            return new NextResponse("Period not found", { status: 404 });
        }

        return NextResponse.json(period);
    } catch (error) {
        console.error("Error fetching period:", error);
        return new NextResponse("Internal Error: " + (error instanceof Error ? error.message : "Unknown"), { status: 500 });
    }
}

export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string; periodId: string }> }
) {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const { periodId } = await params;
        const body = await req.json();
        const { name, startDate, endDate, isActive } = body;

        const period = await prisma.periodAssignment.update({
            where: { id: periodId },
            data: {
                ...(name !== undefined && { name }),
                ...(startDate !== undefined && { startDate: new Date(startDate) }),
                ...(endDate !== undefined && { endDate: new Date(endDate) }),
                ...(isActive !== undefined && { isActive }),
            },
        });

        console.log("Period updated successfully:", period.id);
        return NextResponse.json(period);
    } catch (error) {
        console.error("Error updating period:", error);
        return new NextResponse("Internal Error: " + (error instanceof Error ? error.message : "Unknown"), { status: 500 });
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string; periodId: string }> }
) {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const { periodId } = await params;

        // Check if period has submissions
        const existingPeriod = await prisma.periodAssignment.findUnique({
            where: { id: periodId },
            include: {
                _count: {
                    select: {
                        submissions: true,
                    },
                },
            },
        });

        if (!existingPeriod) {
            return new NextResponse("Period not found", { status: 404 });
        }

        if (existingPeriod._count.submissions > 0) {
            return NextResponse.json(
                { error: "Period has submissions and cannot be deleted", submissionCount: existingPeriod._count.submissions },
                { status: 403 }
            );
        }

        await prisma.periodAssignment.delete({
            where: { id: periodId },
        });

        console.log("Period deleted successfully:", periodId);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting period:", error);
        return new NextResponse("Internal Error: " + (error instanceof Error ? error.message : "Unknown"), { status: 500 });
    }
}
