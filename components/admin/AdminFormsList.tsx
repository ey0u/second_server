"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Plus, Edit, Lock, Trash2, Edit2, View, Eye } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

interface Form {
    id: string;
    title: string;
    createdAt: string;
    description: string;
    isPublished: boolean;
    _count?: { submissions: number };
}

export default function AdminFormsList() {
    const [forms, setForms] = useState<Form[]>([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    useEffect(() => {
        fetch("/api/forms")
            .then((res) => {
                if (res.ok) return res.json();
                throw new Error("Failed to fetch");
            })
            .then((data) => {
                console.log(data);
                setForms(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const deleteForm = async (formId: string, formTitle: string) => {
        if (!confirm(`Are you sure you want to delete "${formTitle}"?\n\nThis action cannot be undone.`)) {
            return;
        }

        setDeletingId(formId);
        try {
            const res = await fetch(`/api/forms/${formId}`, {
                method: "DELETE",
            });

            const data = await res.json();

            if (!res.ok) {
                if (res.status === 403) {
                    toast.error("Cannot delete form", {
                        description: `This form has ${data.submissionCount} submission${data.submissionCount > 1 ? 's' : ''} and cannot be deleted.`,
                    });
                } else {
                    throw new Error(data.error || "Failed to delete");
                }
                return;
            }

            toast.success("Form deleted", {
                description: "The form has been permanently deleted.",
            });

            // Remove from list
            setForms(forms.filter(f => f.id !== formId));
        } catch (error) {
            console.error(error);
            toast.error("Error", {
                description: "Failed to delete form. Please try again.",
            });
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Managed Forms</h2>
                <Link href="/admin/forms/new">
                    <Button className="gap-2">
                        <Plus size={16} /> Create New Form
                    </Button>
                </Link>
            </div>

            {loading ? (
                <div className="text-center py-8 text-gray-500">Loading forms...</div>
            ) : forms.length === 0 ? (
                <Card className="bg-slate-50 border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                        <p className="text-slate-500 mb-4">No forms created yet.</p>
                        <Link href="/admin/forms/new">
                            <Button variant="outline">Create your first form</Button>
                        </Link>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {forms.map((form) => (
                        <Card key={form.id} className="hover:shadow-lg transition-all border-none duration-300 hover:-translate-y-1 hover:z-10 relative">
                            <CardHeader className="pb-1">
                                <CardTitle className="text-lg">{form.title}</CardTitle>
                                <CardDescription className="line-clamp-2">{form.description}</CardDescription>
                                <CardDescription className="line-clamp-2">
                                    {new Date(form.createdAt).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric'
                                    })}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-sm text-gray-500 mb-4">
                                    Status: <span className={form.isPublished ? "text-green-600 font-medium" : "text-yellow-600"}>
                                        {form.isPublished ? "Published" : "Draft"}
                                    </span>
                                    {form._count && form._count.submissions > 0 && (
                                        <span className="ml-2 text-xs text-orange-600 font-semibold">
                                            ({form._count.submissions} submission{form._count.submissions > 1 ? 's' : ''})
                                        </span>
                                    )}
                                </div>
                                <div className="flex justify-end gap-2">
                                    {(!form._count || form._count.submissions === 0) && (
                                        <Link href={`/admin/forms/${form.id}/edit`}>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="cursor-pointer gap-1"
                                                title="Edit form"
                                            >
                                                <Edit className="h-3 w-3" />
                                            </Button>
                                        </Link>)}

                                    {(!form._count || form._count.submissions === 0) && (
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            className="cursor-pointer gap-1"
                                            onClick={() => deleteForm(form.id, form.title)}
                                            disabled={deletingId === form.id}
                                            title="Delete"
                                        >
                                            {deletingId === form.id ? "Deleting..." : <Trash2 />}
                                        </Button>
                                    )}
                                    <Link href={`/admin/forms/${form.id}/submissions`}>
                                        <Button variant="secondary" size="sm" className="cursor-pointer">View Submissions</Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )
            }
        </div >
    );
}
