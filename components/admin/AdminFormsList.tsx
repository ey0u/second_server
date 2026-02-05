"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Plus } from "lucide-react";
import Link from "next/link";
import { toast } from "@/hooks/use-toast";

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
                                </div>
                                <div className="flex justify-end gap-2">
                                    <Link href={`/admin/forms/${form.id}/submissions`}>
                                        <Button variant="secondary" size="sm" className="cursor-pointer">View Submissions</Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div >
    );
}
