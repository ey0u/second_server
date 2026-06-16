import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { FormTemplateRenderer } from "@/components/form-renderer/FormTemplateRenderer";

export default async function SubmitFormPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ periodId?: string }>;
}) {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    const { id: formTemplateId } = await params;
    const { periodId } = await searchParams;

    if (!periodId) {
        redirect("/dashboard/forms");
    }

    // Fetch form template with sections and fields
    const formTemplate = await prisma.formTemplate.findUnique({
        where: { id: formTemplateId },
        include: {
            sections: {
                include: {
                    fields: {
                        orderBy: { order: 'asc' },
                    },
                },
                orderBy: { order: 'asc' },
            },
        },
    });

    if (!formTemplate) {
        notFound();
    }

    // Fetch period assignment
    const period = await prisma.periodAssignment.findUnique({
        where: { id: periodId },
    });

    if (!period || !period.isActive) {
        return (
            <div className="p-8">
                <div className="max-w-2xl mx-auto">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                        <h1 className="text-xl font-semibold text-red-900 mb-2">Period Not Available</h1>
                        <p className="text-red-700">
                            This period is not active for submissions. Please contact your administrator.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // Check if user already submitted for this period
    const existingSubmission = await prisma.submission.findUnique({
        where: {
            submittedById_periodAssignmentId: {
                submittedById: session.user.id,
                periodAssignmentId: periodId,
            },
        },
    });

    if (existingSubmission) {
        return (
            <div className="p-8">
                <div className="max-w-2xl mx-auto">
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                        <h1 className="text-xl font-semibold text-yellow-900 mb-2">Already Submitted</h1>
                        <p className="text-yellow-700 mb-4">
                            You have already submitted this form for the period "{period.name}".
                        </p>
                        <button
                            onClick={() => window.history.back()}
                            className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
                        >
                            Go Back
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 bg-slate-50 min-h-screen">
            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">{formTemplate.name}</h1>
                    <p className="text-gray-600 mt-1">
                        Period: {period.name} ({new Date(period.startDate).toLocaleDateString()} - {new Date(period.endDate).toLocaleDateString()})
                    </p>
                </div>
                <FormTemplateRenderer
                    formTemplate={formTemplate}
                    periodId={periodId}
                />
            </div>
        </div>
    );
}
