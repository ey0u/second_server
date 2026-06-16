import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, XCircle, AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { SubmissionReviewActions } from "@/components/admin/SubmissionReviewActions";

export default async function SubmissionReviewPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
        redirect("/login");
    }

    const { id } = await params;

    const submission = await prisma.submission.findUnique({
        where: { id },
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
            submittedBy: true,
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
    });

    if (!submission) return notFound();

    // Convert values to a more usable format
    const valuesMap = new Map();
    submission.values.forEach((value: any) => {
        valuesMap.set(value.fieldId, {
            valueText: value.valueText,
            valueNumeric: value.valueNumeric,
            valueBoolean: value.valueBoolean,
        });
    });

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "APPROVED":
                return <CheckCircle className="h-5 w-5 text-green-600" />;
            case "REJECTED":
                return <XCircle className="h-5 w-5 text-red-600" />;
            case "IN_REVIEW":
                return <Clock className="h-5 w-5 text-blue-600" />;
            default:
                return <AlertCircle className="h-5 w-5 text-yellow-600" />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "APPROVED":
                return "bg-green-100 text-green-700 hover:bg-green-100";
            case "REJECTED":
                return "bg-red-100 text-red-700 hover:bg-red-100";
            case "IN_REVIEW":
                return "bg-blue-100 text-blue-700 hover:bg-blue-100";
            default:
                return "bg-yellow-100 text-yellow-700 hover:bg-yellow-100";
        }
    };

    return (
        <div className="p-8 bg-slate-50 min-h-screen">
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4 mb-6">
                    <Link href="/admin/submissions">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold text-gray-900">{submission.formTemplate.name}</h1>
                        <p className="text-gray-600 mt-1">
                            Period: {submission.periodAssignment.name}
                        </p>
                    </div>
                </div>

                {/* Submission Info */}
                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <div>
                                <CardTitle className="text-xl">Submission Details</CardTitle>
                                <div className="mt-2 space-y-1 text-sm text-gray-600">
                                    <p>Submitted by: {submission.submittedBy.name} ({submission.submittedBy.email})</p>
                                    {submission.submittedBy.region && <p>Region: {submission.submittedBy.region}</p>}
                                    <p>Submitted: {new Date(submission.createdAt).toLocaleString()}</p>
                                </div>
                            </div>
                            <Badge
                                className={getStatusColor(submission.status)}
                            >
                                <div className="flex items-center gap-1">
                                    {getStatusIcon(submission.status)}
                                    {submission.status}
                                </div>
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <SubmissionReviewActions submissionId={submission.id} currentStatus={submission.status} />
                    </CardContent>
                </Card>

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

                {/* Comments Section */}
                <Card>
                    <CardHeader>
                        <CardTitle>History & Feedback</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {submission.comments.length === 0 && (
                            <p className="text-gray-400 italic">No comments yet.</p>
                        )}
                        {submission.comments.map((comment: any) => (
                            <div key={comment.id} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                                <div className="flex justify-between text-xs text-gray-500 mb-1">
                                    <span className="font-medium">{comment.author.name}</span>
                                    <span>{new Date(comment.createdAt).toLocaleString()}</span>
                                </div>
                                <p className="text-gray-700">{comment.message}</p>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
