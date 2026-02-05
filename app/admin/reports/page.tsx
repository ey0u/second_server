"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Eye, FileText, Users, Calendar, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

export default function FormsListPage() {
    const [forms, setForms] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        fetch("/api/forms")
            .then((res) => res.json())
            .then((json) => {
                const publishedForms = json.filter((form: any) => form.isPublished);
                setForms(publishedForms);
                setLoading(false);
            });
    }, []);
    console.log("form", forms)
    const goToFormDetails = (formId: string) => {
        if (!formId) {
            console.error("Attempted to navigate with empty formId");
            return;
        }
        router.push(`/admin/reports/${formId}`);
    };

    const columns = [
        {
            key: "title",
            header: "Form Title",
            render: (form: any) => (
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-50">
                        <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                        <div className="font-medium text-slate-900">{form.title}</div>
                        {form.description && (
                            <div className="text-sm text-slate-500 line-clamp-1">{form.description}</div>
                        )}
                    </div>
                </div>
            ),
        },
        {
            key: "submissions",
            header: "Submissions",
            render: (form: any) => (
                <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-slate-400" />
                    <span className="font-medium">{form._count?.submissions || 0}</span>
                    <span className="text-sm text-slate-500">responses</span>
                </div>
            ),
        },
        {
            key: "createdAt",
            header: "Created",
            render: (form: any) => (
                <div className="text-sm text-slate-500">
                    {new Date(form.createdAt).toLocaleDateString()}
                </div>
            ),
        },
        {
            key: "status",
            header: "Status",
            render: (form: any) => (
                <Badge variant={form.isPublished ? "default" : "secondary"} className="capitalize">
                    {form.isPublished ? "Published" : "Draft"}
                </Badge>
            ),
        },
        {
            key: "actions",
            header: "",
            render: (form: any) => (
                <div className="flex justify-end">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            goToFormDetails(form.id);
                        }}
                        className="gap-2"
                    >
                        View Reports
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <div className="p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Form Reports</h1>
                    <p className="text-slate-500">
                        Select a form to view detailed submissions and analytics
                    </p>
                </div>
                <div className="text-sm text-slate-500">
                    {forms.length} {forms.length === 1 ? 'form' : 'forms'} found
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            ) : forms.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center p-12 text-center">
                        <FileText className="h-12 w-12 text-slate-300 mb-4" />
                        <h3 className="text-lg font-medium text-slate-900 mb-2">No forms found</h3>
                        <p className="text-slate-500 max-w-md">
                            Create your first form to start collecting responses and generating reports.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="border rounded-lg overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50">
                                {columns.map((col) => (
                                    <TableHead key={col.key} className="font-semibold">
                                        {col.header}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {forms.map((form) => (
                                <TableRow
                                    key={form.id}
                                    className="hover:bg-slate-50 cursor-pointer"
                                    onClick={() => goToFormDetails(form.id)}
                                >
                                    {columns.map((col) => (
                                        <TableCell key={col.key}>
                                            {col.render(form)}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}
        </div>
    );
}