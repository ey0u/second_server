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
        const regions = await prisma.region.findMany({
            orderBy: { name: 'asc' }
        });
        return NextResponse.json(regions);
    } catch (error) {
        console.error("Error fetching regions:", error);
        return new NextResponse("Error fetching regions", { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const body = await req.json();
        const { name } = body;

        if (!name || name.trim() === "") {
            return new NextResponse("Region name is required", { status: 400 });
        }

        const region = await prisma.region.create({
            data: { name: name.trim() }
        });

        return NextResponse.json({ success: true, region });
    } catch (error: any) {
        console.error("Error creating region:", error);
        if (error.code === 'P2002') {
            return new NextResponse("Region name already exists", { status: 400 });
        }
        return new NextResponse("Error creating region", { status: 500 });
    }
}

