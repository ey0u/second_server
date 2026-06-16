import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const body = await req.json();
        const { oldPassword, newPassword, confirmPassword } = body;

        // Validation
        if (!oldPassword || !newPassword || !confirmPassword) {
            return new NextResponse("All fields are required", { status: 400 });
        }

        if (newPassword !== confirmPassword) {
            return new NextResponse("New password and confirm password do not match", { status: 400 });
        }

        if (newPassword.length < 6) {
            return new NextResponse("New password must be at least 6 characters", { status: 400 });
        }

        // Get current user
        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        });

        if (!user) {
            return new NextResponse("User not found", { status: 404 });
        }

        // Verify old password
        const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
        if (!isOldPasswordValid) {
            return new NextResponse("Current password is incorrect", { status: 400 });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        await prisma.user.update({
            where: { id: user.id },
            data: { password: hashedPassword }
        });

        return NextResponse.json({ success: true, message: "Password changed successfully" });
    } catch (error) {
        console.error("Error changing password:", error);
        return new NextResponse("Error changing password", { status: 500 });
    }
}

