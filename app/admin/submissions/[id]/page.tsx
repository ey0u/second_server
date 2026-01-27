import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { FormRenderer } from "@/components/form-renderer/FormRenderer"; // Read-only mode?
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SubmissionStatus } from "@prisma/client";
import { SubmissionReviewActions } from "@/components/admin/SubmissionReviewActions"; // Client component
import { FormField } from "@/types/form";

export default async function SubmissionReviewPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const submission = await prisma.submission.findUnique({
        where: { id },
        include: {
            form: true,
            submittedBy: true,
            comments: { orderBy: { createdAt: 'desc' }, include: { author: true } }
        },
    });

    if (!submission) return notFound();

    const schema = submission.form.schema as unknown as FormField[];
    const data = submission.data as Record<string, any>;

    return (
        <div className="p-8 bg-slate-50 min-h-screen">
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold">{submission.form.title} - Submission</h1>
                        <p className="text-gray-600">Submitted by: {submission.submittedBy.name} ({submission.submittedBy.region})</p>
                        <div className="mt-2 text-sm">
                            Status: <span className="font-bold">{submission.status}</span>
                        </div>
                    </div>
                    <div className="space-x-2">
                        <SubmissionReviewActions submissionId={submission.id} currentStatus={submission.status} />
                    </div>
                </div>

                {/* Read-Only View of Data */}
                <div className="space-y-4">
                    {schema.map((field) => (
                        <Card key={field.id} className="opacity-90">
                            <CardHeader className="py-3">
                                <CardTitle className="text-base font-medium">{field.label}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {field.type === 'grid' ? (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm border">
                                            <thead className="bg-gray-100">
                                                <tr>
                                                    <th className="px-2 py-1 border">#</th>
                                                    {field.columns?.map(col => <th key={col.id} className="px-2 py-1 border">{col.label}</th>)}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {((data[field.id] as any[]) || []).map((row: any, i: number) => (
                                                    <tr key={i}>
                                                        <td className="px-2 py-1 border">{i + 1}</td>
                                                        {field.columns?.map(col => (
                                                            <td key={col.id} className="px-2 py-1 border">{row[col.id]}</td>
                                                        ))}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="p-2 bg-gray-50 rounded border">
                                        {data[field.id]?.toString() || "N/A"}
                                    </div>
                                )}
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
                        {submission.comments.length === 0 && <p className="text-gray-400 italic">No comments yet.</p>}
                        {submission.comments.map((comment) => (
                            <div key={comment.id} className="border-b pb-2">
                                <div className="text-xs text-gray-500 flex justify-between">
                                    <span className="font-semibold">{comment.author.name}</span>
                                    <span>{new Date(comment.createdAt).toLocaleString()}</span>
                                </div>
                                <p className="mt-1">{comment.message}</p>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
