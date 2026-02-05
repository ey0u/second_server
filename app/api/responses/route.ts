import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const formId = searchParams.get("formId");

    const where: any = {};

    if (formId) {
        where.formId = formId;
    }

    const responses = await prisma.formResponse.findMany({
        where,
        orderBy: { approvedAt: 'desc' },
        include: {
            submission: {
                include: {
                    form: {
                        select: {
                            title: true,
                            description: true,
                        }
                    },
                    submittedBy: {
                        select: {
                            name: true,
                            email: true,
                        }
                    }
                }
            }
        }
    });

    return NextResponse.json(responses);
}
