import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, FileText, CheckCircle, Clock } from "lucide-react";
import Link from "next/link";

export default async function FormsPage() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    // Get all form templates with their active periods
    const formTemplates = await prisma.formTemplate.findMany({
        orderBy: { createdAt: "desc" },
        include: {
            periods: {
                where: { isActive: true },
                orderBy: { startDate: 'desc' },
            },
            sections: {
                include: {
                    _count: {
                        select: {
                            fields: true,
                        },
                    },
                },
                orderBy: { order: 'asc' },
            },
        },
    });

    // Get user's existing submissions
    const userSubmissions = await prisma.submission.findMany({
        where: {
            submittedById: session.user.id,
        },
        select: {
            periodAssignmentId: true,
            formTemplateId: true,
            status: true,
        },
    });

    // Create a set of submitted (formTemplateId, periodAssignmentId) pairs
    const submittedPairs = new Set(
        userSubmissions.map(s => `${s.formTemplateId}-${s.periodAssignmentId}`)
    );

    return (
        <div className="space-y-6 p-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Available Forms</h1>
                <p className="text-gray-600 mt-1">Submit data for active periods</p>
            </div>

            {formTemplates.length === 0 ? (
                <Card className="border-dashed border-2 border-gray-300 h-[400px] flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-white">
                    <div className="text-center space-y-4">
                        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
                            <FileText className="h-8 w-8 text-blue-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">No forms available</h3>
                            <p className="text-gray-600 mt-1">Check back later when forms are published</p>
                        </div>
                    </div>
                </Card>
            ) : (
                <div className="grid gap-6">
                    {formTemplates.map((template) => (
                        <Card key={template.id}>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div>
                                        <CardTitle className="text-xl">{template.name}</CardTitle>
                                        {template.description && (
                                            <CardDescription className="mt-1">{template.description}</CardDescription>
                                        )}
                                    </div>
                                    <Badge variant="outline">
                                        {template.sections.reduce((acc, s) => acc + s._count.fields, 0)} fields
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-700 mb-3">Active Periods</h3>
                                        {template.periods.length === 0 ? (
                                            <div className="text-sm text-gray-500 italic">
                                                No active periods for this form
                                            </div>
                                        ) : (
                                            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                                                {template.periods.map((period) => {
                                                    const isSubmitted = submittedPairs.has(`${template.id}-${period.id}`);
                                                    return (
                                                        <div
                                                            key={period.id}
                                                            className="border rounded-lg p-4 space-y-3"
                                                        >
                                                            <div className="flex items-start justify-between">
                                                                <div className="flex items-center gap-2">
                                                                    <Calendar className="h-4 w-4 text-gray-500" />
                                                                    <span className="font-medium">{period.name}</span>
                                                                </div>
                                                                {isSubmitted ? (
                                                                    <Badge variant="default" className="gap-1">
                                                                        <CheckCircle className="h-3 w-3" />
                                                                        Submitted
                                                                    </Badge>
                                                                ) : (
                                                                    <Badge variant="outline" className="gap-1">
                                                                        <Clock className="h-3 w-3" />
                                                                        Pending
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                            <div className="text-xs text-gray-500">
                                                                {new Date(period.startDate).toLocaleDateString()} - {new Date(period.endDate).toLocaleDateString()}
                                                            </div>
                                                            {!isSubmitted && (
                                                                <Link
                                                                    href={`/dashboard/forms/${template.id}/submit?periodId=${period.id}`}
                                                                    className="block"
                                                                >
                                                                    <Button size="sm" className="w-full">
                                                                        Submit Form
                                                                    </Button>
                                                                </Link>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
