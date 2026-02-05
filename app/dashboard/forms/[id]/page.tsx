import { prisma } from "@/lib/prisma";
import { FormRenderer } from "@/components/form-renderer/FormRenderer";
import { notFound } from "next/navigation";
import { FormField } from "@/types/form";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function FormPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const session = await getServerSession(authOptions);

    if (!session) return notFound();

    const form = await prisma.form.findUnique({
        where: { id },
    });

    if (!form) return notFound();

    // Check if submission exists
    const existingSubmission = await prisma.submission.findFirst({
        where: {
            formId: id,
            submittedById: session.user.id
        },
        include: {
            comments: {
                orderBy: { createdAt: 'desc' },
                include: { author: true }
            }
        }
    });

    const schema = form.schema as unknown as FormField[];
    const initialData = existingSubmission ? (existingSubmission.data as Record<string, any>) : undefined;
    const isApproved = existingSubmission?.status === "APPROVED";

    return (
        <div className="p-8 bg-slate-50 min-h-screen">
            {/* Approval Notice */}
            {isApproved && (
                <div className="max-w-4xl mx-auto mb-8 bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 bg-green-500 rounded-full flex items-center justify-center">
                            <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="font-semibold text-green-800">Submission Approved</h3>
                            <p className="text-sm text-green-700">This form has been approved and can no longer be edited.</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Feedback Section */}
            {existingSubmission && existingSubmission.comments.length > 0 && (
                <div className="max-w-4xl mx-auto mb-8 bg-orange-50 border border-orange-200 rounded-lg p-4">
                    <h3 className="font-semibold text-orange-800 mb-2">Feedback & History</h3>
                    <div className="space-y-3">
                        {existingSubmission.comments.map((comment) => (
                            <div key={comment.id} className="text-sm border-b border-orange-100 last:border-0 pb-2 last:pb-0">
                                <div className="flex justify-between text-orange-700/70 text-xs mb-1">
                                    <span>{comment.author.name}</span>
                                    <span>{new Date(comment.createdAt).toLocaleString()}</span>
                                </div>
                                <p className="text-orange-900">{comment.message}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Pending Review Notice */}
            {existingSubmission?.status === "PENDING" && (
                <div className="max-w-4xl mx-auto mb-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center">
                            <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="font-semibold text-blue-800">Under Review</h3>
                            <p className="text-sm text-blue-700">This submission is currently under review by an admin. You can edit it only if changes are requested.</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Rejected Notice */}
            {existingSubmission?.status === "REJECTED" && (
                <div className="max-w-4xl mx-auto mb-8 bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 bg-red-500 rounded-full flex items-center justify-center">
                            <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="font-semibold text-red-800">Submission Rejected</h3>
                            <p className="text-sm text-red-700">Your submission was rejected. You may edit and resubmit it.</p>
                        </div>
                    </div>
                </div>
            )}

            <FormRenderer
                formId={form.id}
                title={form.title}
                description={form.description || ""}
                schema={schema}
                initialData={initialData}
                submissionId={existingSubmission?.id}
                readOnly={existingSubmission ? !["REQUEST_CHANGES", "REJECTED"].includes(existingSubmission.status) : false}
            />
        </div>
    );
}
