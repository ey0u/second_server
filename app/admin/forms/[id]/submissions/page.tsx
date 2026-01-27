import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function FormSubmissionsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const form = await prisma.form.findUnique({
        where: { id },
    });

    if (!form) return notFound();

    const submissions = await prisma.submission.findMany({
        where: { formId: id },
        include: { submittedBy: true },
        orderBy: { submittedAt: "desc" },
    });

    return (
        <div className="p-8 bg-slate-50 min-h-screen">
            <div className="max-w-4xl mx-auto">
                <div className="mb-6 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold">Submissions for: {form.title}</h1>
                        <p className="text-gray-500">Total Submissions: {submissions.length}</p>
                    </div>
                    <Link href="/admin">
                        <Button variant="outline">Back to Forms</Button>
                    </Link>
                </div>

                <div className="space-y-4">
                    {submissions.length === 0 ? (
                        <div className="text-center py-10 bg-white rounded border">
                            No submissions yet.
                        </div>
                    ) : (
                        submissions.map((sub) => (
                            <Card key={sub.id} className="hover:shadow-sm transition-shadow">
                                <CardHeader className="py-4">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <h3 className="font-semibold">{sub.submittedBy.name}</h3>
                                            <p className="text-sm text-gray-500">{sub.submittedBy.region} • {new Date(sub.submittedAt).toLocaleDateString()}</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className={`text-sm font-bold px-2 py-1 rounded
                                        ${sub.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                                                    sub.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                                                        sub.status === 'REQUEST_CHANGES' ? 'bg-orange-100 text-orange-700' :
                                                            'bg-blue-100 text-blue-700'}`}>
                                                {sub.status.replace("_", " ")}
                                            </span>
                                            <Link href={`/admin/submissions/${sub.id}`}>
                                                <Button size="sm" variant="secondary">Review</Button>
                                            </Link>
                                        </div>
                                    </div>
                                </CardHeader>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
