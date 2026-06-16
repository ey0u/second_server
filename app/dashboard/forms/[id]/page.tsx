import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react";

export default async function FormDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const session = await getServerSession(authOptions);

    if (!session) return notFound();

    // Get the user's submission for this form template
    const submission = await prisma.submission.findFirst({
        where: {
            formTemplateId: id,
            submittedById: session.user.id,
        },
        include: {
            formTemplate: {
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
            },
            periodAssignment: true,
            values: {
                include: {
                    field: true,
                },
            },
            comments: {
                orderBy: { createdAt: 'desc' },
                include: { author: true },
            },
        },
        orderBy: { createdAt: 'desc' },
    });

    if (!submission) {
        // No submission exists, redirect to forms list
        redirect("/dashboard/forms");
    }

    // Convert values to a more usable format
    const valuesMap = new Map();
    submission.values.forEach((value: any) => {
        valuesMap.set(value.fieldId, {
            valueText: value.valueText,
            valueNumeric: value.valueNumeric,
            valueBoolean: value.valueBoolean,
        });
    });

    const isApproved = submission.status === "APPROVED";
    const isPending = submission.status === "IN_REVIEW";
    const isRejected = submission.status === "REJECTED";
    const isDraft = submission.status === "DRAFT";

    return (
        <div className="p-8 bg-slate-50 min-h-screen">
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">{submission.formTemplate.name}</h1>
                    <p className="text-gray-600 mt-1">
                        Period: {submission.periodAssignment.name}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                        <Badge variant={
                            isApproved ? "default" :
                            isRejected ? "destructive" :
                            isPending ? "secondary" :
                            "outline"
                        }>
                            {submission.status}
                        </Badge>
                        <span className="text-sm text-gray-500">
                            Submitted: {new Date(submission.createdAt).toLocaleDateString()}
                        </span>
                    </div>
                </div>

                {/* Status Notices */}
                {isApproved && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-center gap-2">
                            <CheckCircle className="h-5 w-5 text-green-600" />
                            <div>
                                <h3 className="font-semibold text-green-800">Submission Approved</h3>
                                <p className="text-sm text-green-700">This form has been approved and can no longer be edited.</p>
                            </div>
                        </div>
                    </div>
                )}

                {isPending && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-center gap-2">
                            <Clock className="h-5 w-5 text-blue-600" />
                            <div>
                                <h3 className="font-semibold text-blue-800">Under Review</h3>
                                <p className="text-sm text-blue-700">This submission is currently under review by an admin.</p>
                            </div>
                        </div>
                    </div>
                )}

                {isRejected && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-center gap-2">
                            <XCircle className="h-5 w-5 text-red-600" />
                            <div>
                                <h3 className="font-semibold text-red-800">Submission Rejected</h3>
                                <p className="text-sm text-red-700">Your submission was rejected.</p>
                            </div>
                        </div>
                    </div>
                )}

                {isDraft && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <div className="flex items-center gap-2">
                            <AlertCircle className="h-5 w-5 text-yellow-600" />
                            <div>
                                <h3 className="font-semibold text-yellow-800">Draft</h3>
                                <p className="text-sm text-yellow-700">This submission is still in draft status.</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Feedback Section */}
                {submission.comments.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Feedback & History</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {submission.comments.map((comment: any) => (
                                    <div key={comment.id} className="border-b border-gray-100 last:border-0 pb-3 last:pb-0">
                                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                                            <span className="font-medium">{comment.author.name}</span>
                                            <span>{new Date(comment.createdAt).toLocaleString()}</span>
                                        </div>
                                        <p className="text-gray-700">{comment.message}</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Form Values Display */}
                <div className="space-y-6">
                    {submission.formTemplate.sections.map((section: any) => (
                        <Card key={section.id}>
                            <CardHeader>
                                <CardTitle className="text-xl">{section.title}</CardTitle>
                                {section.description && (
                                    <p className="text-gray-600 text-sm mt-1">{section.description}</p>
                                )}
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {section.fields.map((field: any) => {
                                        const value = valuesMap.get(field.id);
                                        let displayValue = "-";

                                        if (value) {
                                            if (value.valueText !== null) displayValue = value.valueText;
                                            else if (value.valueNumeric !== null) displayValue = value.valueNumeric.toString();
                                            else if (value.valueBoolean !== null) displayValue = value.valueBoolean ? "Yes" : "No";
                                        }

                                        return (
                                            <div key={field.id} className="flex justify-between items-start py-2 border-b border-gray-100 last:border-0">
                                                <div className="flex-1">
                                                    <span className="font-medium text-gray-900">
                                                        {field.label}
                                                        {field.isRequired && <span className="text-red-500 ml-1">*</span>}
                                                    </span>
                                                    <span className="text-xs text-gray-500 ml-2">({field.type})</span>
                                                </div>
                                                <div className="text-right font-medium">
                                                    {displayValue}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
}
