import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { FileText, Clock } from "lucide-react";

export default async function MyReportsPage() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    // Fetch my submissions
    const mySubmissions = await prisma.submission.findMany({
        where: { submittedById: session.user.id },
        include: {
            formTemplate: {
                select: {
                    id: true,
                    name: true,
                    description: true,
                }
            },
            periodAssignment: {
                select: {
                    id: true,
                    name: true,
                    startDate: true,
                    endDate: true,
                }
            }
        },
        orderBy: { createdAt: "desc" },
    });

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-semibold">My Reports</h2>
                    <p className="text-sm text-gray-600 mt-1">View and manage your form submissions</p>
                </div>
            </div>

            {mySubmissions.length === 0 ? (
                <Card className="bg-slate-50 border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                        <FileText className="h-12 w-12 text-slate-400 mb-4" />
                        <p className="text-slate-500 mb-4">No submissions yet.</p>
                        <Link href="/dashboard/forms">
                            <Button variant="outline">Go to Available Forms</Button>
                        </Link>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {mySubmissions.map((submission) => {
                        const isApproved = submission.status === "APPROVED";
                        const isPending = submission.status === "PENDING";
                        const needsChanges = submission.status === "REQUEST_CHANGES";

                        return (
                            <Card 
                                key={submission.id} 
                                className="hover:shadow-lg transition-all border-none duration-300 hover:-translate-y-1 hover:z-10 relative"
                            >
                                <CardHeader className="pb-1">
                                    <CardTitle className="text-lg">{submission.formTemplate.name}</CardTitle>
                                    <CardDescription className="line-clamp-2">
                                        {submission.formTemplate.description || "No description"}
                                    </CardDescription>
                                    <CardDescription className="text-xs">
                                        Period: {submission.periodAssignment.name}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <Badge
                                                variant={
                                                    submission.status === 'APPROVED' ? 'default' :
                                                        submission.status === 'REQUEST_CHANGES' ? 'destructive' :
                                                            'secondary'
                                                }
                                                className={
                                                    submission.status === 'APPROVED' ? 'bg-green-100 text-green-700 hover:bg-green-100' :
                                                        submission.status === 'REQUEST_CHANGES' ? 'bg-orange-100 text-orange-700 hover:bg-orange-100' :
                                                            'bg-blue-100 text-blue-700 hover:bg-blue-100'
                                                }
                                            >
                                                {submission.status === 'REQUEST_CHANGES' ? 'Changes Requested' : submission.status}
                                            </Badge>
                                            <div className="flex items-center gap-1 text-xs text-gray-500">
                                                <Clock className="h-3.5 w-3.5" />
                                                {new Date(submission.createdAt).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric'
                                                })}
                                            </div>
                                        </div>
                                        <div className="flex justify-end">
                                            <Link href={`/dashboard/forms/${submission.formTemplate.id}`}>
                                                <Button
                                                    size="sm"
                                                    variant={isApproved ? "outline" : "default"}
                                                    className={isApproved ? "text-green-600 border-green-300 hover:bg-green-50" : ""}
                                                >
                                                    {isApproved ? "View Report" :
                                                        needsChanges ? "Edit & Resubmit" :
                                                            isPending ? "Edit Report" :
                                                                "View Details"}
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

