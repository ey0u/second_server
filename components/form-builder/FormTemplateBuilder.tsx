"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    Plus,
    Trash2,
    GripVertical,
    ChevronUp,
    ChevronDown,
    Settings2,
    LayoutGrid,
    Hash,
    Type,
    AlertCircle,
    Lock,
    FolderOpen,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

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

interface FormTemplateBuilderProps {
    params?: Promise<{ id: string }>;
}

export function FormTemplateBuilder({ params }: FormTemplateBuilderProps = {}) {
    const router = useRouter();
    const [templateId, setTemplateId] = useState<string | null>(null);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [sections, setSections] = useState<Section[]>([]);
    const [loading, setLoading] = useState(false);
    const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
    const [activeFieldId, setActiveFieldId] = useState<string | null>(null);
    const [submissionCount, setSubmissionCount] = useState(0);
    const [isLoadingTemplate, setIsLoadingTemplate] = useState(false);

    useEffect(() => {
        async function loadTemplate() {
            if (!params) {
                setSections([
                    {
                        id: crypto.randomUUID(),
                        title: "Basic Information",
                        description: "General information about the submission",
                        order: 0,
                        fields: [
                            {
                                id: crypto.randomUUID(),
                                label: "Total Revenue",
                                key: "total_revenue",
                                type: "DECIMAL",
                                isRequired: true,
                                order: 0,
                            },
                        ],
                    },
                ]);
                return;
            }

            setIsLoadingTemplate(true);
            try {
                const resolvedParams = await params;
                const id = resolvedParams.id;
                setTemplateId(id);

                const response = await fetch(`/api/form-templates/${id}`);
                if (!response.ok) {
                    throw new Error('Failed to load form template');
                }

                const templateData = await response.json();
                setName(templateData.name || "");
                setDescription(templateData.description || "");
                
                const transformedSections = templateData.sections?.map((section: any) => ({
                    id: section.id,
                    title: section.title,
                    description: section.description,
                    order: section.order,
                    fields: section.fields?.map((field: any) => ({
                        id: field.id,
                        label: field.label,
                        key: field.key,
                        type: field.type,
                        isRequired: field.isRequired,
                        order: field.order,
                    })) || [],
                })) || [];
                
                setSections(transformedSections);
                setSubmissionCount(templateData._count?.submissions || 0);
            } catch (error) {
                console.error('Error loading form template:', error);
                toast.error("Failed to load form template");
            } finally {
                setIsLoadingTemplate(false);
            }
        }

        loadTemplate();
    }, [params]);

    if (isLoadingTemplate) {
        return <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center space-y-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                <p className="text-sm text-gray-500">Loading form template...</p>
            </div>
        </div>;
    }

    const addSection = () => {
        const newSection: Section = {
            id: crypto.randomUUID(),
            title: "New Section",
            description: "",
            order: sections.length,
            fields: [],
        };
        setSections([...sections, newSection]);
        setActiveSectionId(newSection.id);
    };

    const removeSection = (id: string) => {
        setSections(sections.filter((s) => s.id !== id));
        toast.success("Section removed");
    };

    const updateSection = (id: string, updates: Partial<Section>) => {
        setSections(sections.map((s) => (s.id === id ? { ...s, ...updates } : s)));
    };

    const addField = (sectionId: string) => {
        const section = sections.find((s) => s.id === sectionId);
        if (section) {
            const newField: FieldDefinition = {
                id: crypto.randomUUID(),
                label: "New Field",
                key: `field_${Date.now()}`,
                type: "TEXT",
                isRequired: false,
                order: section.fields.length,
            };
            updateSection(sectionId, {
                fields: [...section.fields, newField],
            });
            setActiveFieldId(newField.id);
        }
    };

    const removeField = (sectionId: string, fieldId: string) => {
        const section = sections.find((s) => s.id === sectionId);
        if (section) {
            updateSection(sectionId, {
                fields: section.fields.filter((f) => f.id !== fieldId),
            });
            toast.success("Field removed");
        }
    };

    const updateField = (sectionId: string, fieldId: string, updates: Partial<FieldDefinition>) => {
        const section = sections.find((s) => s.id === sectionId);
        if (section) {
            updateSection(sectionId, {
                fields: section.fields.map((f) => (f.id === fieldId ? { ...f, ...updates } : f)),
            });
        }
    };

    const moveSection = (id: string, direction: 'up' | 'down') => {
        const index = sections.findIndex(s => s.id === id);
        if (
            (direction === 'up' && index === 0) ||
            (direction === 'down' && index === sections.length - 1)
        ) {
            return;
        }

        const newSections = [...sections];
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        [newSections[index], newSections[swapIndex]] = [newSections[swapIndex], newSections[index]];
        
        newSections.forEach((section, idx) => {
            section.order = idx;
        });
        
        setSections(newSections);
    };

    const moveField = (sectionId: string, fieldId: string, direction: 'up' | 'down') => {
        const section = sections.find(s => s.id === sectionId);
        if (!section) return;

        const index = section.fields.findIndex(f => f.id === fieldId);
        if (
            (direction === 'up' && index === 0) ||
            (direction === 'down' && index === section.fields.length - 1)
        ) {
            return;
        }

        const newFields = [...section.fields];
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        [newFields[index], newFields[swapIndex]] = [newFields[swapIndex], newFields[index]];
        
        newFields.forEach((field, idx) => {
            field.order = idx;
        });
        
        updateSection(sectionId, { fields: newFields });
    };

    async function saveTemplate() {
        if (!name) {
            toast.error("Name is required");
            return;
        }

        if (sections.length === 0) {
            toast.error("At least one section is required");
            return;
        }

        if (templateId && submissionCount > 0) {
            toast.error("Template is locked");
            return;
        }

        setLoading(true);
        try {
            const url = templateId ? `/api/form-templates/${templateId}` : "/api/form-templates";
            const method = templateId ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, description, sections }),
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                if (res.status === 403 && errorData.submissionCount) {
                    setSubmissionCount(errorData.submissionCount);
                    return;
                }
                throw new Error("Failed to save");
            }

            toast.success(templateId ? "Template updated!" : "Template saved!");
            router.push("/admin/form-templates");
            router.refresh();
        } catch (error) {
            console.error(error);
            toast.error("Error", {
                description: "Failed to save template. Please try again.",
            });
        } finally {
            setLoading(false);
        }
    }

    const fieldTypeIcons = {
        TEXT: <Type className="h-4 w-4" />,
        NUMBER: <Hash className="h-4 w-4" />,
        DECIMAL: <Hash className="h-4 w-4" />,
        PERCENTAGE: <Hash className="h-4 w-4" />,
        BOOLEAN: <AlertCircle className="h-4 w-4" />,
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto p-4 lg:p-6">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        {templateId ? 'Edit Form Template' : 'Form Template Builder'}
                        {submissionCount > 0 && <Badge variant="destructive" className="ml-3">Read-Only</Badge>}
                    </h1>
                    <p className="text-gray-600 mt-1">
                        {templateId
                            ? submissionCount > 0
                                ? `Viewing template (${submissionCount} submission${submissionCount > 1 ? 's' : ''} received)`
                                : 'Edit your form template structure'
                            : 'Create reusable form templates with sections. Periods are managed separately.'}
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button
                        variant="outline"
                        onClick={() => router.push("/admin/form-templates")}
                    >
                        View All Templates
                    </Button>
                    <Button
                        onClick={saveTemplate}
                        disabled={loading || submissionCount > 0}
                    >
                        {loading ? "Saving..." : templateId ? "Update Template" : "Create Template"}
                    </Button>
                </div>
            </div>

            {templateId && submissionCount > 0 && (
                <Alert variant="destructive" className="border-red-300 bg-red-50">
                    <Lock className="h-5 w-5 text-red-600" />
                    <AlertTitle className="text-red-900 font-semibold">Template Locked</AlertTitle>
                    <AlertDescription className="text-red-800">
                        This template has received <strong>{submissionCount}</strong> submission{submissionCount > 1 ? 's' : ''} and cannot be edited.
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-6">
                    <Card className="border-2 border-dashed border-blue-100 bg-gradient-to-br from-blue-50 to-white">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Settings2 className="h-5 w-5 text-blue-600" />
                                Template Settings
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-3">
                                <Label className="text-sm font-medium">Template Name *</Label>
                                <Input
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. Monthly Sales Report"
                                    disabled={submissionCount > 0}
                                />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-sm font-medium">Description</Label>
                                <Textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Brief description of the template's purpose..."
                                    className="min-h-[100px]"
                                    disabled={submissionCount > 0}
                                />
                            </div>

                            <div className="pt-4 border-t">
                                <div className="flex items-center justify-between">
                                    <Label className="text-sm font-medium">Statistics</Label>
                                </div>
                                <div className="grid grid-cols-1 gap-3 mt-3 text-xs text-gray-600">
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <div className="font-medium">Sections</div>
                                        <div className="text-2xl font-bold text-gray-900">
                                            {sections.length}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-2 space-y-4">
                    {sections.length === 0 ? (
                        <Card className="border-dashed border-2 border-gray-300 h-[400px] flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-white">
                            <div className="text-center space-y-4">
                                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
                                    <FolderOpen className="h-8 w-8 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">No sections yet</h3>
                                    <p className="text-gray-600 mt-1">Start building your template by adding sections</p>
                                </div>
                                <Button onClick={addSection} disabled={submissionCount > 0} className="gap-2">
                                    <Plus className="h-4 w-4" />
                                    Add First Section
                                </Button>
                            </div>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            {sections.map((section, sectionIndex) => (
                                <Card
                                    key={section.id}
                                    className={`border-2 transition-all ${activeSectionId === section.id
                                        ? 'border-blue-300 bg-gradient-to-r from-blue-50 to-blue-50/50'
                                        : 'border-gray-200'
                                        }`}
                                >
                                    <CardContent className="pt-6">
                                        <div className="flex items-start gap-4 mb-4">
                                            <div className="flex flex-col items-center gap-1">
                                                <div className="p-2 rounded-lg bg-gray-100 cursor-grab">
                                                    <GripVertical className="h-4 w-4 text-gray-500" />
                                                </div>
                                                <div className="flex flex-col gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-6 w-6"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            moveSection(section.id, 'up');
                                                        }}
                                                        disabled={sectionIndex === 0 || submissionCount > 0}
                                                    >
                                                        <ChevronUp className="h-3 w-3" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-6 w-6"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            moveSection(section.id, 'down');
                                                        }}
                                                        disabled={sectionIndex === sections.length - 1 || submissionCount > 0}
                                                    >
                                                        <ChevronDown className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="flex-1 space-y-3">
                                                <div className="flex items-center gap-2">
                                                    <Input
                                                        value={section.title}
                                                        onChange={(e) => updateSection(section.id, { title: e.target.value })}
                                                        className="font-semibold text-lg border-0 p-0 h-auto focus-visible:ring-0 shadow-none"
                                                        placeholder="Section title"
                                                        disabled={submissionCount > 0}
                                                    />
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => removeSection(section.id)}
                                                        disabled={submissionCount > 0}
                                                        className="text-red-600 hover:text-red-700"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>

                                                <Textarea
                                                    value={section.description || ""}
                                                    onChange={(e) => updateSection(section.id, { description: e.target.value })}
                                                    placeholder="Section description (optional)"
                                                    className="min-h-[60px]"
                                                    disabled={submissionCount > 0}
                                                />

                                                <div className="space-y-2 mt-4">
                                                    <div className="flex items-center justify-between">
                                                        <Label className="text-sm font-medium">Fields</Label>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => addField(section.id)}
                                                            disabled={submissionCount > 0}
                                                            className="gap-2"
                                                        >
                                                            <Plus className="h-4 w-4" />
                                                            Add Field
                                                        </Button>
                                                    </div>

                                                    {section.fields.length === 0 ? (
                                                        <div className="text-center py-8 text-gray-500 text-sm">
                                                            No fields in this section yet
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-2">
                                                            {section.fields.map((field, fieldIndex) => (
                                                                <div
                                                                    key={field.id}
                                                                    className="flex items-center gap-3 p-3 border rounded-lg bg-gray-50"
                                                                >
                                                                    <div className="flex flex-col gap-1">
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            className="h-6 w-6"
                                                                            onClick={() => moveField(section.id, field.id, 'up')}
                                                                            disabled={fieldIndex === 0 || submissionCount > 0}
                                                                        >
                                                                            <ChevronUp className="h-3 w-3" />
                                                                        </Button>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            className="h-6 w-6"
                                                                            onClick={() => moveField(section.id, field.id, 'down')}
                                                                            disabled={fieldIndex === section.fields.length - 1 || submissionCount > 0}
                                                                        >
                                                                            <ChevronDown className="h-3 w-3" />
                                                                        </Button>
                                                                    </div>

                                                                    <div className="flex-1 grid grid-cols-2 gap-2">
                                                                        <Input
                                                                            value={field.label}
                                                                            onChange={(e) => updateField(section.id, field.id, { label: e.target.value })}
                                                                            placeholder="Field label"
                                                                            disabled={submissionCount > 0}
                                                                        />
                                                                        <Input
                                                                            value={field.key}
                                                                            onChange={(e) => updateField(section.id, field.id, { key: e.target.value })}
                                                                            placeholder="Field key"
                                                                            disabled={submissionCount > 0}
                                                                        />
                                                                    </div>

                                                                    <Select
                                                                        value={field.type}
                                                                        onValueChange={(val) => updateField(section.id, field.id, { type: val as any })}
                                                                        disabled={submissionCount > 0}
                                                                    >
                                                                        <SelectTrigger className="w-[140px]">
                                                                            <SelectValue />
                                                                        </SelectTrigger>
                                                                        <SelectContent>
                                                                            <SelectItem value="TEXT">Text</SelectItem>
                                                                            <SelectItem value="NUMBER">Number</SelectItem>
                                                                            <SelectItem value="DECIMAL">Decimal</SelectItem>
                                                                            <SelectItem value="PERCENTAGE">Percentage</SelectItem>
                                                                            <SelectItem value="BOOLEAN">Boolean</SelectItem>
                                                                        </SelectContent>
                                                                    </Select>

                                                                    <div className="flex items-center gap-2">
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={field.isRequired}
                                                                            onChange={(e) => updateField(section.id, field.id, { isRequired: e.target.checked })}
                                                                            disabled={submissionCount > 0}
                                                                            className="h-4 w-4"
                                                                        />
                                                                        <Label className="text-xs">Required</Label>
                                                                    </div>

                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        onClick={() => removeField(section.id, field.id)}
                                                                        disabled={submissionCount > 0}
                                                                        className="text-red-600 hover:text-red-700"
                                                                    >
                                                                        <Trash2 className="h-4 w-4" />
                                                                    </Button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                            <Button
                                onClick={addSection}
                                disabled={submissionCount > 0}
                                variant="outline"
                                className="w-full gap-2"
                            >
                                <Plus className="h-4 w-4" />
                                Add Section
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
