"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

interface FieldDefinition {
    id: string;
    label: string;
    key: string;
    type: "NUMBER" | "DECIMAL" | "PERCENTAGE" | "TEXT" | "BOOLEAN";
    isRequired: boolean;
    order: number;
}

interface Section {
    id: string;
    title: string;
    description?: string;
    order: number;
    fields: FieldDefinition[];
}

interface FormTemplate {
    id: string;
    name: string;
    description?: string;
    sections: Section[];
}

interface FormTemplateRendererProps {
    formTemplate: FormTemplate;
    periodId: string;
}

export function FormTemplateRenderer({ formTemplate, periodId }: FormTemplateRendererProps) {
    const router = useRouter();
    const [answers, setAnswers] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState(false);

    const handleInputChange = (fieldId: string, value: any) => {
        setAnswers((prev) => ({ ...prev, [fieldId]: value }));
    };

    const validateForm = () => {
        for (const section of formTemplate.sections) {
            for (const field of section.fields) {
                if (field.isRequired && (!answers[field.id] || answers[field.id] === "")) {
                    toast.error(`Field "${field.label}" is required`);
                    return false;
                }
            }
        }
        return true;
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const res = await fetch("/api/submissions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    formId: formTemplate.id,
                    periodAssignmentId: periodId,
                    data: answers,
                }),
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                if (res.status === 400 && errorData.includes && errorData.includes("already submitted")) {
                    toast.error("Already submitted", {
                        description: "You have already submitted this form for this period.",
                    });
                } else {
                    toast.error("Submission failed", {
                        description: errorData.error || "Please try again.",
                    });
                }
                return;
            }

            toast.success("Form submitted successfully!");
            router.push("/dashboard/forms");
            router.refresh();
        } catch (error) {
            console.error(error);
            toast.error("Error", {
                description: "Failed to submit form. Please try again.",
            });
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {formTemplate.sections.map((section) => (
                <Card key={section.id}>
                    <CardHeader>
                        <CardTitle className="text-xl">{section.title}</CardTitle>
                        {section.description && (
                            <p className="text-gray-600 text-sm mt-1">{section.description}</p>
                        )}
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {section.fields.map((field) => (
                            <div key={field.id} className="space-y-2">
                                <Label htmlFor={field.id}>
                                    {field.label}
                                    {field.isRequired && <span className="text-red-500 ml-1">*</span>}
                                </Label>
                                {field.type === "TEXT" && (
                                    <Input
                                        id={field.id}
                                        required={field.isRequired}
                                        value={answers[field.id] || ""}
                                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                                        placeholder={`Enter ${field.label.toLowerCase()}`}
                                    />
                                )}
                                {field.type === "NUMBER" && (
                                    <Input
                                        id={field.id}
                                        type="number"
                                        required={field.isRequired}
                                        value={answers[field.id] || ""}
                                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                                        placeholder={`Enter ${field.label.toLowerCase()}`}
                                    />
                                )}
                                {field.type === "DECIMAL" && (
                                    <Input
                                        id={field.id}
                                        type="number"
                                        step="0.01"
                                        required={field.isRequired}
                                        value={answers[field.id] || ""}
                                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                                        placeholder={`Enter ${field.label.toLowerCase()}`}
                                    />
                                )}
                                {field.type === "PERCENTAGE" && (
                                    <div className="flex items-center gap-2">
                                        <Input
                                            id={field.id}
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max="100"
                                            required={field.isRequired}
                                            value={answers[field.id] || ""}
                                            onChange={(e) => handleInputChange(field.id, e.target.value)}
                                            placeholder={`Enter ${field.label.toLowerCase()}`}
                                            className="flex-1"
                                        />
                                        <span className="text-gray-600">%</span>
                                    </div>
                                )}
                                {field.type === "BOOLEAN" && (
                                    <div className="flex items-center gap-2">
                                        <input
                                            id={field.id}
                                            type="checkbox"
                                            checked={answers[field.id] || false}
                                            onChange={(e) => handleInputChange(field.id, e.target.checked)}
                                            className="h-4 w-4"
                                        />
                                        <Label htmlFor={field.id} className="text-sm text-gray-600">
                                            Yes
                                        </Label>
                                    </div>
                                )}
                            </div>
                        ))}
                    </CardContent>
                </Card>
            ))}

            <div className="flex justify-end gap-3">
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                    disabled={loading}
                >
                    Cancel
                </Button>
                <Button type="submit" size="lg" disabled={loading}>
                    {loading ? "Submitting..." : "Submit Form"}
                </Button>
            </div>
        </form>
    );
}
