import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function DELETE(
    req: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        // Check if any users are using this region
        const region = await prisma.region.findUnique({
            where: { id: params.id }
        });

        if (!region) {
            return new NextResponse("Region not found", { status: 404 });
        }

        const usersWithRegion = await prisma.user.findFirst({
            where: { region: region.name }
        });

        if (usersWithRegion) {
            return new NextResponse("Cannot delete region: users are assigned to it", { status: 400 });
        }

        await prisma.region.delete({
            where: { id: params.id }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting region:", error);
        return new NextResponse("Error deleting region", { status: 500 });
    }
}

