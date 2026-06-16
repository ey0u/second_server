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
    const allForms = await prisma.form.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
    });

    // Fetch my submissions to check status for each form
    const mySubmissions = await prisma.submission.findMany({
        where: { submittedById: session.user.id },
        include: { form: true },
        orderBy: { submittedAt: "desc" },
    });

    // Create a set of form IDs that have been submitted
    const submittedFormIds = new Set(mySubmissions.map(sub => sub.formId));

    // Filter out forms that have already been submitted
    const unfilledForms = allForms.filter(form => !submittedFormIds.has(form.id));

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-semibold">Available Forms</h2>
                    <p className="text-sm text-gray-600 mt-1">Region: {session.user.region}</p>
                </div>
            </div>

            {unfilledForms.length === 0 ? (
                <div className="flex items-center justify-center min-h-[400px]">
                    <Card className="bg-slate-50 border-dashed w-full max-w-md">
                        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <p className="text-slate-500 text-lg mb-2">No form published</p>
                            <p className="text-slate-400 text-sm">There are currently no new forms available for you to fill.</p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {unfilledForms.map((form) => {
                        return (
                            <Card 
                                key={form.id} 
                                className="hover:shadow-lg transition-all border-none duration-300 hover:-translate-y-1 hover:z-10 relative"
                            >
                                <CardHeader className="pb-1">
                                    <CardTitle className="text-lg">{form.title}</CardTitle>
                                    <CardDescription className="line-clamp-2">{form.description}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-sm text-gray-500 mb-4">
                                        <span className="text-gray-400">Not started</span>
                                    </div>
                                    <div className="flex justify-end">
                                        <Link href={`/dashboard/forms/${form.id}`}>
                                            <Button
                                                size="sm"
                                                variant="default"
                                            >
                                                Start Report
                                            </Button>
                                        </Link>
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
