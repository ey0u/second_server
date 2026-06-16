import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Clock, CheckCircle, XCircle, AlertCircle, ArrowLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

export default async function FormReportsPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
        redirect("/login");
    }

    const { id } = await params;

    // Fetch form template with periods that have submissions
    const formTemplate = await prisma.formTemplate.findUnique({
        where: { id },
        include: {
            periods: {
                where: {
                    submissions: {
                        some: {}
                    }
                },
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
    });

    if (!formTemplate) {
        return (
            <div className="p-8">
                <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                    <h2 className="text-xl font-medium text-slate-900 mb-2">Form not found</h2>
                    <p className="text-slate-500">The form you're looking for doesn't exist.</p>
                </div>
            </div>
        );
    }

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
            <div className="flex items-center gap-4">
                <Link href="/admin/reports">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div className="flex-1">
                    <h2 className="text-xl font-semibold">{formTemplate.name}</h2>
                    <p className="text-sm text-gray-600 mt-1">
                        {formTemplate.description || "No description"}
                    </p>
                </div>
                <Badge variant="outline">
                    {formTemplate._count.submissions} total submissions
                </Badge>
            </div>

            {formTemplate.periods.length === 0 ? (
                <Card className="bg-slate-50 border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                        <FileText className="h-12 w-12 text-slate-400 mb-4" />
                        <p className="text-slate-500">No periods with submissions yet.</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {formTemplate.periods.map((period) => (
                        <Card key={period.id} className="border-none">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <ChevronRight className="h-4 w-4 text-gray-500" />
                                        <span className="font-medium">{period.name}</span>
                                        <span className="text-sm text-gray-500">
                                            ({new Date(period.startDate).toLocaleDateString()} - {new Date(period.endDate).toLocaleDateString()})
                                        </span>
                                    </div>
                                    <Badge variant="secondary">
                                        {period._count.submissions} submissions
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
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
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
