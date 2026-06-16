import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Clock, CheckCircle, XCircle, AlertCircle, ChevronDown, ChevronRight } from "lucide-react";
import Link from "next/link";

export default async function SubmissionsPage() {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
        redirect("/login");
    }

    // Fetch all form templates with their periods and submissions
    const formTemplates = await prisma.formTemplate.findMany({
        include: {
            periods: {
                include: {
                    submissions: {
                        include: {
                            submittedBy: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                    region: true,
                                }
                            },
                            _count: {
                                select: {
                                    comments: true,
                                }
                            }
                        },
                        orderBy: { createdAt: "desc" },
                    },
                    _count: {
                        select: {
                            submissions: true,
                        }
                    }
                },
                orderBy: { startDate: "desc" },
            },
            _count: {
                select: {
                    submissions: true,
                }
            }
        },
        orderBy: { name: "asc" },
    });

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "APPROVED":
                return <CheckCircle className="h-4 w-4 text-green-600" />;
            case "REJECTED":
                return <XCircle className="h-4 w-4 text-red-600" />;
            case "IN_REVIEW":
                return <Clock className="h-4 w-4 text-blue-600" />;
            default:
                return <AlertCircle className="h-4 w-4 text-yellow-600" />;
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
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-semibold">Form Submissions</h2>
                    <p className="text-sm text-gray-600 mt-1">Review submissions organized by form and period</p>
                </div>
            </div>

            {formTemplates.length === 0 ? (
                <Card className="bg-slate-50 border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                        <FileText className="h-12 w-12 text-slate-400 mb-4" />
                        <p className="text-slate-500">No form templates found.</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-6">
                    {formTemplates.map((template) => (
                        <Card key={template.id} className="border-none">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="text-xl flex items-center gap-2">
                                            <FileText className="h-5 w-5" />
                                            {template.name}
                                        </CardTitle>
                                        <CardDescription className="mt-1">
                                            {template.description || "No description"}
                                        </CardDescription>
                                    </div>
                                    <Badge variant="outline">
                                        {template._count.submissions} total submissions
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {template.periods.length === 0 ? (
                                    <p className="text-sm text-gray-500 italic">No periods defined for this form.</p>
                                ) : (
                                    template.periods.map((period) => (
                                        <div key={period.id} className="border rounded-lg overflow-hidden">
                                            <div className="bg-slate-50 px-4 py-3 flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <ChevronDown className="h-4 w-4 text-gray-500" />
                                                    <span className="font-medium">{period.name}</span>
                                                    <span className="text-sm text-gray-500">
                                                        ({new Date(period.startDate).toLocaleDateString()} - {new Date(period.endDate).toLocaleDateString()})
                                                    </span>
                                                </div>
                                                <Badge variant="secondary">
                                                    {period._count.submissions} submissions
                                                </Badge>
                                            </div>
                                            {period.submissions.length === 0 ? (
                                                <div className="p-4 text-center text-sm text-gray-500 italic">
                                                    No submissions for this period yet.
                                                </div>
                                            ) : (
                                                <div className="divide-y">
                                                    {period.submissions.map((submission) => (
                                                        <div key={submission.id} className="p-4 hover:bg-slate-50 transition-colors">
                                                            <div className="flex items-start justify-between">
                                                                <div className="flex-1">
                                                                    <div className="flex items-center gap-3">
                                                                        <span className="font-medium text-gray-900">
                                                                            {submission.submittedBy.name}
                                                                        </span>
                                                                        {submission.submittedBy.region && (
                                                                            <span className="text-sm text-gray-500">
                                                                                ({submission.submittedBy.region})
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                                                                        <span>{submission.submittedBy.email}</span>
                                                                        <span>•</span>
                                                                        <span>Submitted: {new Date(submission.createdAt).toLocaleDateString()}</span>
                                                                        {submission._count.comments > 0 && (
                                                                            <>
                                                                                <span>•</span>
                                                                                <span>{submission._count.comments} comment{submission._count.comments > 1 ? 's' : ''}</span>
                                                                            </>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center gap-3">
                                                                    <Badge
                                                                        className={getStatusColor(submission.status)}
                                                                    >
                                                                        <div className="flex items-center gap-1">
                                                                            {getStatusIcon(submission.status)}
                                                                            {submission.status}
                                                                        </div>
                                                                    </Badge>
                                                                    <Link href={`/admin/submissions/${submission.id}`}>
                                                                        <Button size="sm">
                                                                            Review
                                                                        </Button>
                                                                    </Link>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
