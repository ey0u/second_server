import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const body = await req.json();
        const { title, description, fields } = body;

        console.log("Creating form with:", { title, createdById: session.user.id });

        const form = await prisma.form.create({
            data: {
                title,
                description: description || null,
                schema: fields, // JSON
                createdById: session.user.id,
                isPublished: true, // Auto-publish for now
            },
        });

        console.log("Form created successfully:", form.id);
        return NextResponse.json(form);
    } catch (error) {
        console.error("Error creating form:", error);
        return new NextResponse("Internal Error: " + (error instanceof Error ? error.message : "Unknown"), { status: 500 });
    }
}

export async function GET(req: Request) {
    console.log("hello world ")
    const session = await getServerSession(authOptions);

    if (!session) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    // Admins see all forms, Reps see assigned (for now all)
    const forms = await prisma.form.findMany({
        orderBy: { createdAt: "desc" },
        include: {
            _count: {
                select: {
                    submissions: true
                }
            }
        }
    });

    return NextResponse.json(forms);
}
