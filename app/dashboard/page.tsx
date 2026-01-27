import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default async function RepDashboard() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    // Fetch all published forms
    const forms = await prisma.form.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
    });

    // Fetch my submissions to check status for each form
    const mySubmissions = await prisma.submission.findMany({
        where: { submittedById: session.user.id },
        include: { form: true },
        orderBy: { submittedAt: "desc" },
    });

    // Create a map of formId to submission for quick lookup
    const submissionMap = new Map(mySubmissions.map(sub => [sub.formId, sub]));

    return (
        <div className="p-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold">Regional Dashboard</h1>
                <p className="text-gray-600">Region: {session.user.region}</p>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
                <section className="space-y-4">
                    <h2 className="text-xl font-semibold">Available Forms</h2>
                    {forms.length === 0 ? (
                        <p>No forms available.</p>
                    ) : (
                        <div className="grid gap-4">
                            {forms.map((form) => {
                                const submission = submissionMap.get(form.id);
                                const isApproved = submission?.status === "APPROVED";
                                const isPending = submission?.status === "PENDING";
                                const needsChanges = submission?.status === "REQUEST_CHANGES";

                                return (
                                    <Card key={form.id}>
                                        <CardHeader className="pb-2">
                                            <CardTitle>{form.title}</CardTitle>
                                            <CardDescription>{form.description}</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="flex items-center justify-between">
                                                <Link href={`/dashboard/forms/${form.id}`}>
                                                    <Button
                                                        size="sm"
                                                        variant={isApproved ? "outline" : "default"}
                                                        className={isApproved ? "text-green-600 border-green-300 hover:bg-green-50" : ""}
                                                    >
                                                        {isApproved ? "View Report" :
                                                            needsChanges ? "Edit & Resubmit" :
                                                                isPending ? "Edit Report" :
                                                                    "Start Report"}
                                                    </Button>
                                                </Link>
                                                {submission && (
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
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </section>

                <section className="space-y-4">
                    <h2 className="text-xl font-semibold">Recent Submissions</h2>
                    {mySubmissions.length === 0 ? (
                        <p className="text-gray-500">No submissions yet.</p>
                    ) : (
                        <div className="grid gap-4">
                            {mySubmissions.slice(0, 5).map((sub) => (
                                <Card key={sub.id}>
                                    <CardHeader className="pb-2">
                                        <div className="flex justify-between">
                                            <CardTitle className="text-base">{sub.form.title}</CardTitle>
                                            <Badge
                                                variant={
                                                    sub.status === 'APPROVED' ? 'default' :
                                                        sub.status === 'REQUEST_CHANGES' ? 'destructive' :
                                                            'secondary'
                                                }
                                                className={
                                                    sub.status === 'APPROVED' ? 'bg-green-100 text-green-700 hover:bg-green-100' :
                                                        sub.status === 'REQUEST_CHANGES' ? 'bg-orange-100 text-orange-700 hover:bg-orange-100' :
                                                            'bg-blue-100 text-blue-700 hover:bg-blue-100'
                                                }
                                            >
                                                {sub.status === 'REQUEST_CHANGES' ? 'Changes Requested' : sub.status}
                                            </Badge>
                                        </div>
                                        <CardDescription className="text-xs">
                                            Submitted: {new Date(sub.submittedAt).toLocaleDateString()}
                                        </CardDescription>
                                    </CardHeader>
                                </Card>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
