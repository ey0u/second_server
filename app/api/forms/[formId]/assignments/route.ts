import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
    req: Request,
    { params }: { params: { formId: string } }
) {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const [assignedUsers, assignedGroups] = await Promise.all([
            prisma.formAssignment.findMany({
                where: { formId: params.formId },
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
            }),
            prisma.formGroupAssignment.findMany({
                where: { formId: params.formId },
                include: {
                    group: {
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
                    },
                },
            }),
        ]);

        return NextResponse.json({
            users: assignedUsers.map(au => au.user),
            groups: assignedGroups.map(ag => ag.group),
        });
    } catch (error) {
        console.error("Error fetching form assignments:", error);
        return new NextResponse("Error fetching form assignments", { status: 500 });
    }
}

export async function POST(
    req: Request,
    { params }: { params: { formId: string } }
) {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const body = await req.json();
        const { userIds, groupIds } = body;

        console.log("Saving assignments for form:", params.formId, { userIds, groupIds });

        // Delete existing assignments
        await Promise.all([
            prisma.$executeRaw`DELETE FROM "FormAssignment" WHERE "formId" = ${params.formId}`,
            prisma.$executeRaw`DELETE FROM "FormGroupAssignment" WHERE "formId" = ${params.formId}`,
        ]);

        // Create new user assignments - insert one by one
        if (userIds && Array.isArray(userIds) && userIds.length > 0) {
            for (const userId of userIds) {
                // Generate CUID-like ID
                const id = `cl${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
                await prisma.$executeRaw`
                    INSERT INTO "FormAssignment" ("id", "formId", "userId", "createdAt", "updatedAt")
                    VALUES (${id}, ${params.formId}, ${userId}, NOW(), NOW())
                    ON CONFLICT ("formId", "userId") DO NOTHING
                `;
            }
            console.log(`Created ${userIds.length} user assignment(s)`);
        }

        // Create new group assignments - insert one by one
        if (groupIds && Array.isArray(groupIds) && groupIds.length > 0) {
            for (const groupId of groupIds) {
                // Generate CUID-like ID
                const id = `cl${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
                await prisma.$executeRaw`
                    INSERT INTO "FormGroupAssignment" ("id", "formId", "groupId", "createdAt", "updatedAt")
                    VALUES (${id}, ${params.formId}, ${groupId}, NOW(), NOW())
                    ON CONFLICT ("formId", "groupId") DO NOTHING
                `;
            }
            console.log(`Created ${groupIds.length} group assignment(s)`);
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error updating form assignments:", error);
        return NextResponse.json(
            { error: "Error updating form assignments", details: error instanceof Error ? error.message : String(error) },
            { status: 500 }
        );
    }
}

