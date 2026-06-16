import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const groups = await prisma.group.findMany({
            include: {
                users: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                region: true,
                            },
                        },
                    },
                },
            },
            orderBy: { name: 'asc' }
        });
        return NextResponse.json(groups);
    } catch (error) {
        console.error("Error fetching groups:", error);
        return new NextResponse("Error fetching groups", { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const body = await req.json();
        const { name, description, userIds } = body;

        if (!name || !name.trim()) {
            return new NextResponse("Group name is required", { status: 400 });
        }

        // Check if group name already exists
        const existing = await prisma.group.findUnique({
            where: { name: name.trim() }
        });

        if (existing) {
            return new NextResponse("Group name already exists", { status: 400 });
        }

        // Create group with users
        const group = await prisma.group.create({
            data: {
                name: name.trim(),
                description: description?.trim() || null,
                users: {
                    create: (userIds || []).map((userId: string) => ({
                        userId,
                    })),
                },
            },
            include: {
                users: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                region: true,
                            },
                        },
                    },
                },
            },
        });

        return NextResponse.json(group);
    } catch (error) {
        console.error("Error creating group:", error);
        return new NextResponse("Error creating group", { status: 500 });
    }
}

