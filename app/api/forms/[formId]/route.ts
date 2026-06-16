
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ formId: string }> }
) {
    try {
        const { formId } = await params;
        const form = await prisma.form.findUnique({
            where: { id: formId },
            include: {
                _count: {
                    select: {
                        submissions: true
                    }
                }
            }
        });

        if (!form) {
            return NextResponse.json({ error: 'Form not found' }, { status: 404 });
        }

        return NextResponse.json(form);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch form' }, { status: 500 });
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ formId: string }> }
) {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const { formId } = await params;

        // Check if form has any submissions
        const submissionCount = await prisma.submission.count({
            where: { formId }
        });

        if (submissionCount > 0) {
            return NextResponse.json(
                { error: 'Cannot edit form after submissions have been received', submissionCount },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { title, description, fields } = body;

        const updatedForm = await prisma.form.update({
            where: { id: formId },
            data: {
                title,
                description: description || null,
                schema: fields,
            },
        });

        return NextResponse.json(updatedForm);
    } catch (error) {
        console.error("Error updating form:", error);
        return NextResponse.json(
            { error: 'Failed to update form' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ formId: string }> }
) {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const { formId } = await params;

        // Check if form has any submissions
        const submissionCount = await prisma.submission.count({
            where: { formId }
        });

        if (submissionCount > 0) {
            return NextResponse.json(
                { error: 'Cannot delete form with submissions', submissionCount },
                { status: 403 }
            );
        }

        // Delete the form
        await prisma.form.delete({
            where: { id: formId }
        });

        return NextResponse.json({ success: true, message: 'Form deleted successfully' });
    } catch (error) {
        console.error("Error deleting form:", error);
        return NextResponse.json(
            { error: 'Failed to delete form' },
            { status: 500 }
        );
    }
}
