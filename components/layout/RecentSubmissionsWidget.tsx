"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { FileText, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface Submission {
    id: string;
    status: string;
    submittedAt: string;
    form: {
        id: string;
        title: string;
    };
}

interface RecentSubmissionsWidgetProps {
    sidebarOpen: boolean;
}

export function RecentSubmissionsWidget({ sidebarOpen }: RecentSubmissionsWidgetProps) {
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchSubmissions() {
            try {
                const res = await fetch("/api/submissions?limit=5");
                if (res.ok) {
                    const data = await res.json();
                    setSubmissions(data);
                }
            } catch (error) {
                console.error("Failed to fetch submissions:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchSubmissions();
    }, []);

    if (loading) {
        return (
            <div className={cn(
                "mt-4 pt-4 border-t border-slate-200/80",
                !sidebarOpen && "lg:opacity-0 lg:group-hover:opacity-100 lg:transition-opacity"
            )}>
                <div className="text-xs text-slate-500 text-center">Loading...</div>
            </div>
        );
    }

    if (submissions.length === 0) {
        return (
            <div className={cn(
                "mt-4 pt-4 border-t border-slate-200/80",
                !sidebarOpen && "lg:opacity-0 lg:group-hover:opacity-100 lg:transition-opacity"
            )}>
                <div className={cn(
                    "text-xs font-semibold text-slate-700 mb-2",
                    !sidebarOpen && "lg:hidden lg:group-hover:block"
                )}>
                    Recent Submissions
                </div>
                <div className="text-xs text-slate-500">No submissions yet</div>
            </div>
        );
    }

    return (
        <div className={cn(
            "mt-4 pt-4 border-t border-slate-200/80 space-y-2",
            !sidebarOpen && "lg:opacity-0 lg:group-hover:opacity-100 lg:transition-opacity"
        )}>
            <div className={cn(
                "text-xs font-semibold text-slate-700 mb-3 flex items-center gap-2",
                !sidebarOpen && "lg:hidden lg:group-hover:block lg:justify-center"
            )}>
                <FileText className="h-3.5 w-3.5" />
                <span>Recent Submissions</span>
            </div>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {submissions.map((sub) => (
                    <Link
                        key={sub.id}
                        href={`/dashboard/forms/${sub.form.id}`}
                        className="block"
                    >
                        <div className={cn(
                            "p-2 rounded-lg border border-slate-200/80 bg-white/50 hover:bg-white hover:shadow-sm transition-all cursor-pointer",
                            !sidebarOpen && "lg:p-1.5"
                        )}>
                            <div className={cn(
                                "text-xs font-medium text-slate-900 line-clamp-1 mb-1",
                                !sidebarOpen && "lg:hidden lg:group-hover:block"
                            )}>
                                {sub.form.title}
                            </div>
                            <div className="flex items-center justify-between gap-1">
                                <Badge
                                    variant={
                                        sub.status === 'APPROVED' ? 'default' :
                                            sub.status === 'REQUEST_CHANGES' ? 'destructive' :
                                                'secondary'
                                    }
                                    className={cn(
                                        "text-[10px] px-1.5 py-0 h-4",
                                        sub.status === 'APPROVED' && "bg-green-100 text-green-700 hover:bg-green-100",
                                        sub.status === 'REQUEST_CHANGES' && "bg-orange-100 text-orange-700 hover:bg-orange-100",
                                        sub.status === 'PENDING' && "bg-blue-100 text-blue-700 hover:bg-blue-100",
                                        !sidebarOpen && "lg:hidden lg:group-hover:block"
                                    )}
                                >
                                    {sub.status === 'REQUEST_CHANGES' ? 'Changes' : sub.status}
                                </Badge>
                                <div className={cn(
                                    "text-[10px] text-slate-500 flex items-center gap-1",
                                    !sidebarOpen && "lg:hidden lg:group-hover:block"
                                )}>
                                    <Clock className="h-2.5 w-2.5" />
                                    {new Date(sub.submittedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}

