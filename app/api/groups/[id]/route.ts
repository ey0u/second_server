import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
    req: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const group = await prisma.group.findUnique({
            where: { id: params.id },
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

        if (!group) {
            return new NextResponse("Group not found", { status: 404 });
        }

        return NextResponse.json(group);
    } catch (error) {
        console.error("Error fetching group:", error);
        return new NextResponse("Error fetching group", { status: 500 });
    }
}

export async function PUT(
    req: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const body = await req.json();
        const { name, description, userIds } = body;

        const group = await prisma.group.findUnique({
            where: { id: params.id }
        });

        if (!group) {
            return new NextResponse("Group not found", { status: 404 });
        }

        // Check if name is being changed and if it conflicts
        if (name && name.trim() !== group.name) {
            const existing = await prisma.group.findUnique({
                where: { name: name.trim() }
            });
            if (existing) {
                return new NextResponse("Group name already exists", { status: 400 });
            }
        }

        // Update group and users
        const updatedGroup = await prisma.group.update({
            where: { id: params.id },
            data: {
                name: name?.trim() || group.name,
                description: description?.trim() || null,
            },
        });

        // Update users if provided
        if (userIds !== undefined) {
            // Delete all existing user associations
            await prisma.groupUser.deleteMany({
                where: { groupId: params.id }
            });

            // Create new associations
            if (userIds.length > 0) {
                await prisma.groupUser.createMany({
                    data: userIds.map((userId: string) => ({
                        groupId: params.id,
                        userId,
                    })),
                });
            }
        }

        // Fetch updated group with users
        const groupWithUsers = await prisma.group.findUnique({
            where: { id: params.id },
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

        return NextResponse.json(groupWithUsers);
    } catch (error) {
        console.error("Error updating group:", error);
        return new NextResponse("Error updating group", { status: 500 });
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const group = await prisma.group.findUnique({
            where: { id: params.id }
        });

        if (!group) {
            return new NextResponse("Group not found", { status: 404 });
        }


        await prisma.group.delete({
            where: { id: params.id }
        });

        return new NextResponse("Group deleted successfully");
    } catch (error) {
        console.error("Error deleting group:", error);
        return new NextResponse("Error deleting group", { status: 500 });
    }
}

