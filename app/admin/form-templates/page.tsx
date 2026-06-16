import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, FolderOpen, Calendar, FileText, Edit } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default async function FormTemplatesPage() {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
        redirect("/login");
    }

    const formTemplates = await prisma.formTemplate.findMany({
        orderBy: { createdAt: "desc" },
        include: {
            _count: {
                select: {
                    submissions: true,
                    sections: true,
                    periods: true,
                },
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
            periods: {
                orderBy: { startDate: 'asc' },
            },
        },
    });

    return (
        <div className="space-y-6 p-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Form Templates</h1>
                    <p className="text-gray-600 mt-1">Manage reusable form templates for periodic data collection</p>
                </div>
                <Link href="/admin/form-templates/new">
                    <Button className="gap-2">
                        <Plus className="h-4 w-4" />
                        Create Template
                    </Button>
                </Link>
            </div>

            {formTemplates.length === 0 ? (
                <Card className="border-dashed border-2 border-gray-300 h-[400px] flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-white">
                    <div className="text-center space-y-4">
                        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
                            <FolderOpen className="h-8 w-8 text-blue-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">No form templates yet</h3>
                            <p className="text-gray-600 mt-1">Create your first form template to start collecting data</p>
                        </div>
                        <Link href="/admin/form-templates/new">
                            <Button className="gap-2">
                                <Plus className="h-4 w-4" />
                                Create First Template
                            </Button>
                        </Link>
                    </div>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {formTemplates.map((template) => (
                        <Card key={template.id} className="hover:shadow-lg transition-shadow">
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <CardTitle className="text-lg">{template.name}</CardTitle>
                                        {template.description && (
                                            <CardDescription className="mt-1 line-clamp-2">
                                                {template.description}
                                            </CardDescription>
                                        )}
                                    </div>
                                    {template._count.submissions > 0 && (
                                        <Badge variant="default" className="ml-2">
                                            {template._count.submissions} {template._count.submissions === 1 ? 'submission' : 'submissions'}
                                        </Badge>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-3 gap-4 text-center">
                                    <div className="bg-blue-50 p-3 rounded-lg">
                                        <FileText className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                                        <div className="text-2xl font-bold text-gray-900">
                                            {template._count.sections}
                                        </div>
                                        <div className="text-xs text-gray-600">Sections</div>
                                    </div>
                                    <div className="bg-purple-50 p-3 rounded-lg">
                                        <Calendar className="h-5 w-5 text-purple-600 mx-auto mb-1" />
                                        <div className="text-2xl font-bold text-gray-900">
                                            {template._count.periods}
                                        </div>
                                        <div className="text-xs text-gray-600">Periods</div>
                                    </div>
                                    <div className="bg-green-50 p-3 rounded-lg">
                                        <div className="text-2xl font-bold text-gray-900">
                                            {template.sections.reduce((acc, s) => acc + s._count.fields, 0)}
                                        </div>
                                        <div className="text-xs text-gray-600">Fields</div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="text-xs font-medium text-gray-600">Periods:</div>
                                    <div className="flex flex-wrap gap-1">
                                        {template.periods.slice(0, 3).map((period) => (
                                            <Badge key={period.id} variant="outline" className="text-xs">
                                                {period.name}
                                            </Badge>
                                        ))}
                                        {template.periods.length > 3 && (
                                            <Badge variant="outline" className="text-xs">
                                                +{template.periods.length - 3} more
                                            </Badge>
                                        )}
                                    </div>
                                </div>

                                <div className="flex gap-2 pt-2">
                                    <Link href={`/admin/form-templates/${template.id}/edit`} className="flex-1">
                                        <Button variant="outline" size="sm" className="w-full gap-2">
                                            <Edit className="h-4 w-4" />
                                            Edit
                                        </Button>
                                    </Link>
                                    <Link href={`/admin/form-templates/${template.id}/periods`} className="flex-1">
                                        <Button variant="outline" size="sm" className="w-full gap-2">
                                            <Calendar className="h-4 w-4" />
                                            Periods
                                        </Button>
                                    </Link>
                                    <Link href={`/admin/form-templates/${template.id}/submissions`} className="flex-1">
                                        <Button size="sm" className="w-full gap-2">
                                            <FileText className="h-4 w-4" />
                                            Submissions
                                        </Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
