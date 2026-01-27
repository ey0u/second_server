import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const body = await req.json();
        const { formId, data } = body;

        const submission = await prisma.submission.create({
            data: {
                formId,
                submittedById: session.user.id,
                data: data, // JSON
                status: "PENDING",
            },
        });

        return NextResponse.json(submission);
    } catch (error) {
        console.error("Error submitting form:", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
