import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, ChevronRight } from "lucide-react";
import Link from "next/link";

export default async function ReportsPage() {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
        redirect("/login");
    }

    // Fetch form templates that have submissions
    const formTemplates = await prisma.formTemplate.findMany({
        where: {
            submissions: {
                some: {}
            }
        },
        include: {
            _count: {
                select: {
                    submissions: true,
                }
            }
        },
        orderBy: { name: "asc" },
    });

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-semibold">Form Reports</h2>
                    <p className="text-sm text-gray-600 mt-1">Select a form to view submission reports by period</p>
                </div>
            </div>

            {formTemplates.length === 0 ? (
                <Card className="bg-slate-50 border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                        <FileText className="h-12 w-12 text-slate-400 mb-4" />
                        <p className="text-slate-500">No forms with submissions yet.</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {formTemplates.map((template) => (
                        <Link key={template.id} href={`/admin/reports/${template.id}`}>
                            <Card className="hover:shadow-lg transition-all border-none duration-300 hover:-translate-y-1 cursor-pointer">
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <FileText className="h-5 w-5 text-blue-600" />
                                        {template.name}
                                    </CardTitle>
                                    <CardDescription className="line-clamp-2">
                                        {template.description || "No description"}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center justify-between">
                                        <Badge variant="outline">
                                            {template._count.submissions} submissions
                                        </Badge>
                                        <ChevronRight className="h-4 w-4 text-gray-400" />
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
