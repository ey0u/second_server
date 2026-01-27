"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormField, FormOption } from "@/types/form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface FormRendererProps {
    formId: string;
    title: string;
    description: string;
    schema: FormField[];
    initialData?: Record<string, any>;
    submissionId?: string;
    readOnly?: boolean;
}

export function FormRenderer({ formId, title, description, schema, initialData, submissionId, readOnly }: FormRendererProps) {
    const router = useRouter();
    const [answers, setAnswers] = useState<Record<string, any>>(initialData || {});
    const [loading, setLoading] = useState(false);

    const handleInputChange = (fieldId: string, value: any) => {
        setAnswers((prev) => ({ ...prev, [fieldId]: value }));
    };

    const handleGridChange = (fieldId: string, rowIndex: number, colId: string, value: any) => {
        // Structure: answers[fieldId] = [ { col1: val, col2: val }, { ... } ]
        const currentRows = (answers[fieldId] as any[]) || [];
        // Ensure rows exist up to rowIndex
        const newRows = [...currentRows];
        while (newRows.length <= rowIndex) {
            newRows.push({});
        }

        newRows[rowIndex] = { ...newRows[rowIndex], [colId]: value };
        setAnswers((prev) => ({ ...prev, [fieldId]: newRows }));
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            let res;
            if (submissionId) {
                // Edit Mode
                res = await fetch(`/api/submissions/${submissionId}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ data: answers }),
                });
            } else {
                // Create Mode
                res = await fetch("/api/submissions", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ formId, data: answers }),
                });
            }

            if (!res.ok) throw new Error("Submission failed");

            alert(submissionId ? "Submission updated!" : "Form submitted successfully!");
            router.push("/dashboard");
            router.refresh();
        } catch (error) {
            console.error(error);
            alert("Error submitting form");
        } finally {
            setLoading(false);
        }
    }

    // Helper to initialize grid rows if empty (based on default rows in schema)
    // In a real app, use useEffect to init default state.

    return (
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8 pb-10">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold">{title}</h1>
                {submissionId && <span className="text-blue-600 font-medium bg-blue-50 px-2 py-1 rounded text-sm">Editing Existing Submission</span>}
                <p className="text-gray-500 whitespace-pre-wrap">{description}</p>
            </div>

            {schema.map((field) => (
                <Card key={field.id}>
                    <CardHeader>
                        <CardTitle className="text-base">{field.label} {field.required && <span className="text-red-500">*</span>}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {field.type === "text" && (
                            <Input
                                required={field.required}
                                defaultValue={initialData?.[field.id] || ""}
                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                readOnly={readOnly}
                            />
                        )}

                        {field.type === "number" && (
                            <Input
                                type="number"
                                required={field.required}
                                defaultValue={initialData?.[field.id] || ""}
                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                readOnly={readOnly}
                            />
                        )}

                        {field.type === "date" && (
                            <Input
                                type="date"
                                required={field.required}
                                defaultValue={initialData?.[field.id] || ""}
                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                readOnly={readOnly}
                            />
                        )}

                        {field.type === "select" && (
                            <Select onValueChange={(val) => handleInputChange(field.id, val)} defaultValue={initialData?.[field.id] || ""}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select an option" />
                                </SelectTrigger>
                                <SelectContent>
                                    {field.options?.map((opt, i) => (
                                        <SelectItem key={i} value={opt.value}>
                                            {opt.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}

                        {field.type === "grid" && (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3">#</th>
                                            {field.columns?.map((col) => (
                                                <th key={col.id} className="px-4 py-3 min-w-[150px]">{col.label}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {Array.from({ length: field.rows || 5 }).map((_, rowIndex) => {
                                            const rowData = initialData?.[field.id]?.[rowIndex] || {};
                                            return (
                                                <tr key={rowIndex} className="border-b">
                                                    <td className="px-4 py-2 font-medium">{rowIndex + 1}</td>
                                                    {field.columns?.map((col) => (
                                                        <td key={col.id} className="px-2 py-2">
                                                            <Input
                                                                className="h-8"
                                                                type={col.type === 'number' ? 'number' : 'text'}
                                                                defaultValue={rowData[col.id] || ""}
                                                                onChange={(e) => handleGridChange(field.id, rowIndex, col.id, e.target.value)}
                                                                readOnly={readOnly}
                                                            />
                                                        </td>
                                                    ))}
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            ))}

            <div className="flex justify-end">
                <Button type="submit" size="lg" disabled={loading || readOnly}>
                    {loading ? "Submitting..." : (submissionId ? "Update Submission" : "Submit Report")}
                </Button>
            </div>
        </form>
    );
}
