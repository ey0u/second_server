"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FormField, FieldType, FormOption, GridColumn } from "@/types/form";
import {
    Plus,
    Trash2,
    GripVertical,
    Copy,
    Eye,
    Settings2,
    Grid3x3,
    List,
    Calendar,
    Hash,
    Type,
    ChevronDown,
    ChevronUp,
    LayoutGrid,
    Table2,
    MoveUp,
    MoveDown,
    AlertCircle,
    Lock
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface FormBuilderProps {
    params?: Promise<{ id: string }>;
}

export function FormBuilder({ params }: FormBuilderProps = {}) {
    const router = useRouter();
    const [formId, setFormId] = useState<string | null>(null);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [fields, setFields] = useState<FormField[]>([]);
    const [loading, setLoading] = useState(false);
    const [activeFieldId, setActiveFieldId] = useState<string | null>(null);
    const [previewMode, setPreviewMode] = useState(false);
    const [submissionCount, setSubmissionCount] = useState(0);
    const [isLoadingForm, setIsLoadingForm] = useState(false);

    useEffect(() => {
        async function loadForm() {
            if (!params) {
                // New form mode - set default fields
                setFields([
                    {
                        id: crypto.randomUUID(),
                        type: "text",
                        label: "What is your name?",
                        required: true,
                    },
                    {
                        id: crypto.randomUUID(),
                        type: "select",
                        label: "Select your department",
                        required: true,
                        options: [
                            { label: "Sales", value: "sales" },
                            { label: "Marketing", value: "marketing" },
                            { label: "Engineering", value: "engineering" }
                        ]
                    }
                ]);
                return;
            }

            // Edit mode - load existing form
            setIsLoadingForm(true);
            try {
                const resolvedParams = await params;
                const id = resolvedParams.id;
                setFormId(id);

                const response = await fetch(`/api/forms/${id}`);
                if (!response.ok) {
                    throw new Error('Failed to load form');
                }

                const formData = await response.json();
                setTitle(formData.title || "");
                setDescription(formData.description || "");
                setFields(formData.schema as FormField[] || []);
                setSubmissionCount(formData._count?.submissions || 0);
            } catch (error) {
                console.error('Error loading form:', error);
                toast.error("Failed to load form", {
                    description: "Could not load the form data. Please try again."
                });
            } finally {
                setIsLoadingForm(false);
            }
        }

        loadForm();
    }, [params]);


    // Show loading state while form loads or fields initialize
    if (isLoadingForm || (fields.length === 0 && params)) {
        return <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center space-y-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                <p className="text-sm text-gray-500">{formId ? 'Loading form...' : 'Loading form builder...'}</p>
            </div>
        </div>;
    }

    const addField = () => {
        const newField: FormField = {
            id: crypto.randomUUID(),
            type: "text",
            label: "New Question",
            required: false,
        };
        setFields([...fields, newField]);
        setActiveFieldId(newField.id);
    };

    const duplicateField = (fieldId: string) => {
        const field = fields.find(f => f.id === fieldId);
        if (field) {
            const duplicated = {
                ...field,
                id: crypto.randomUUID(),
                label: `${field.label} (Copy)`
            };
            const index = fields.findIndex(f => f.id === fieldId);
            const newFields = [...fields];
            newFields.splice(index + 1, 0, duplicated);
            setFields(newFields);
            setActiveFieldId(duplicated.id);
            toast.error("Field duplicated", {
                description: "The field has been copied successfully."
            });
        }
    };

    const removeField = (id: string) => {
        setFields(fields.filter((f) => f.id !== id));
        toast.error("Field removed", {
            description: "The field has been deleted.",
        });
    };

    const updateField = (id: string, updates: Partial<FormField>) => {
        setFields(fields.map((f) => (f.id === id ? { ...f, ...updates } : f)));
    };

    const addOption = (fieldId: string) => {
        const field = fields.find((f) => f.id === fieldId);
        if (field) {
            const newOption: FormOption = {
                label: `Option ${(field.options?.length || 0) + 1}`,
                value: `option${(field.options?.length || 0) + 1}`
            };
            updateField(fieldId, { options: [...(field.options || []), newOption] });
        }
    };

    const addGridColumn = (fieldId: string) => {
        const field = fields.find((f) => f.id === fieldId);
        if (field) {
            const newCol: GridColumn = {
                id: crypto.randomUUID(),
                label: `Column ${(field.columns?.length || 0) + 1}`,
                type: "text"
            };
            updateField(fieldId, { columns: [...(field.columns || []), newCol] });
        }
    };

    const moveField = (id: string, direction: 'up' | 'down') => {
        const index = fields.findIndex(f => f.id === id);
        if (
            (direction === 'up' && index === 0) ||
            (direction === 'down' && index === fields.length - 1)
        ) {
            return;
        }

        const newFields = [...fields];
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        [newFields[index], newFields[swapIndex]] = [newFields[swapIndex], newFields[index]];
        setFields(newFields);
    };

    const fieldTypeIcons = {
        text: <Type className="h-4 w-4" />,
        number: <Hash className="h-4 w-4" />,
        date: <Calendar className="h-4 w-4" />,
        select: <List className="h-4 w-4" />,
        grid: <Table2 className="h-4 w-4" />,
    };

    async function saveForm() {
        if (!title) {
            toast.error("Title is required", {
                description: "Please enter a title for your form.",
            });
            return;
        }

        if (fields.length === 0) {
            toast.error("No questions", {
                description: "Please add at least one question to your form.",
            });
            return;
        }

        // Check if form is locked due to submissions
        if (formId && submissionCount > 0) {
            toast.error("Form is locked", {
                description: `This form has ${submissionCount} submission${submissionCount > 1 ? 's' : ''} and cannot be edited.`,
            });
            return;
        }

        setLoading(true);
        try {
            const url = formId ? `/api/forms/${formId}` : "/api/forms";
            const method = formId ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, description, fields }),
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                if (res.status === 403 && errorData.submissionCount) {
                    toast.error("Cannot edit form", {
                        description: `This form has ${errorData.submissionCount} submission${errorData.submissionCount > 1 ? 's' : ''} and cannot be edited anymore.`,
                    });
                    setSubmissionCount(errorData.submissionCount);
                    return;
                }
                throw new Error("Failed to save");
            }

            toast.success(formId ? "Form updated!" : "Form saved!", {
                description: formId
                    ? "Your form changes have been saved successfully."
                    : "Your form has been saved successfully.",
            });
            router.push("/admin");
            router.refresh();
        } catch (error) {
            console.error(error);
            toast.error("Error", {
                description: "Failed to save form. Please try again.",
            });
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6 max-w-6xl mx-auto p-4 lg:p-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        {formId ? 'Edit Form' : 'Form Builder'}
                        {submissionCount > 0 && <Badge variant="destructive" className="ml-3">Read-Only</Badge>}
                    </h1>
                    <p className="text-gray-600 mt-1">
                        {formId
                            ? submissionCount > 0
                                ? `Viewing form (${submissionCount} submission${submissionCount > 1 ? 's' : ''} received)`
                                : 'Edit your data collection form'
                            : 'Create and customize data collection forms'}
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button
                        variant="outline"
                        className="gap-2"
                        onClick={() => setPreviewMode(!previewMode)}
                    >
                        <Eye className="h-4 w-4" />
                        {previewMode ? "Edit Mode" : "Preview"}
                    </Button>
                    <Button
                        variant="secondary"
                        className="gap-2"
                        onClick={() => router.push("/admin/forms")}
                    >
                        View All Forms
                    </Button>
                </div>
            </div>

            {/* Warning Banner for Forms with Submissions */}
            {formId && submissionCount > 0 && (
                <Alert variant="destructive" className="border-red-300 bg-red-50">
                    <Lock className="h-5 w-5 text-red-600" />
                    <AlertTitle className="text-red-900 font-semibold">Form Locked - Read-Only Mode</AlertTitle>
                    <AlertDescription className="text-red-800">
                        This form has received <strong>{submissionCount}</strong> submission{submissionCount > 1 ? 's' : ''} and cannot be edited anymore.
                        Changes to the form structure could invalidate existing submission data.
                        {submissionCount === 1 && " If you need to make changes, please create a new form."}
                    </AlertDescription>
                </Alert>
            )}

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form Settings Sidebar */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="border-2 border-dashed border-blue-100 bg-gradient-to-br from-blue-50 to-white">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Settings2 className="h-5 w-5 text-blue-600" />
                                Form Settings
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-3">
                                <Label className="text-sm font-medium">Form Title *</Label>
                                <Input
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Regional Data Collection Q1"
                                    className="h-11"
                                    disabled={submissionCount > 0}
                                />
                                <p className="text-xs text-gray-500">Give your form a descriptive title</p>
                            </div>

                            <div className="space-y-3">
                                <Label className="text-sm font-medium">Description</Label>
                                <Textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Brief description of the form's purpose..."
                                    className="min-h-[100px]"
                                    disabled={submissionCount > 0}
                                />
                            </div>

                            <div className="pt-4 border-t">
                                <div className="flex items-center justify-between">
                                    <Label className="text-sm font-medium">Form Statistics</Label>
                                    <Badge variant="outline" className="text-xs">
                                        {fields.length} {fields.length === 1 ? 'Question' : 'Questions'}
                                    </Badge>
                                </div>
                                <div className="grid grid-cols-2 gap-3 mt-3 text-xs text-gray-600">
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <div className="font-medium">Required</div>
                                        <div className="text-2xl font-bold text-gray-900">
                                            {fields.filter(f => f.required).length}
                                        </div>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <div className="font-medium">Types</div>
                                        <div className="text-2xl font-bold text-gray-900">
                                            {new Set(fields.map(f => f.type)).size}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Field Types Palette */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <LayoutGrid className="h-5 w-5 text-purple-600" />
                                Field Types
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    { type: "text", label: "Text", icon: Type, color: "bg-blue-100 text-blue-700" },
                                    { type: "number", label: "Number", icon: Hash, color: "bg-green-100 text-green-700" },
                                    { type: "date", label: "Date", icon: Calendar, color: "bg-orange-100 text-orange-700" },
                                    { type: "select", label: "Multiple Choice", icon: List, color: "bg-purple-100 text-purple-700" },
                                    { type: "grid", label: "Data Grid", icon: Table2, color: "bg-cyan-100 text-cyan-700" },
                                ].map((item) => (
                                    <Button
                                        key={item.type}
                                        variant="outline"
                                        className="h-auto py-3 flex flex-col items-center justify-center gap-2 hover:scale-[1.02] transition-transform"
                                        disabled={submissionCount > 0}
                                        onClick={() => {
                                            const newField: FormField = {
                                                id: crypto.randomUUID(),
                                                type: item.type as FieldType,
                                                label: `${item.label} Question`,
                                                required: false,
                                            };
                                            if (item.type === 'select') {
                                                newField.options = [{ label: "Option 1", value: "option1" }];
                                            } else if (item.type === 'grid') {
                                                newField.columns = [
                                                    { id: crypto.randomUUID(), label: "Column 1", type: "text" }
                                                ];
                                            }
                                            setFields([...fields, newField]);
                                            setActiveFieldId(newField.id);
                                        }}
                                    >
                                        <div className={`p-2 rounded-lg ${item.color}`}>
                                            <item.icon className="h-5 w-5" />
                                        </div>
                                        <span className="text-xs font-medium">{item.label}</span>
                                    </Button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Form Builder Area */}
                <div className="lg:col-span-2 space-y-4">
                    {previewMode ? (
                        // Preview Mode
                        <Card className="border-blue-100 bg-gradient-to-br from-white to-blue-50/30">
                            <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-50/50 border-b">
                                <CardTitle className="text-2xl">{title || "Untitled Form"}</CardTitle>
                                {description && (
                                    <p className="text-gray-600 mt-1">{description}</p>
                                )}
                            </CardHeader>
                            <CardContent className="pt-8 space-y-6">
                                {fields.map((field, index) => (
                                    <div key={field.id} className="space-y-2">
                                        <div className="flex items-start gap-2">
                                            <span className="flex items-center justify-center h-6 w-6 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mt-1">
                                                {index + 1}
                                            </span>
                                            <div className="flex-1">
                                                <Label className="text-base font-semibold">
                                                    {field.label}
                                                    {field.required && <span className="text-red-500 ml-1">*</span>}
                                                </Label>

                                                {field.type === 'text' && (
                                                    <Input placeholder="Type your answer here..." className="mt-2 h-11" />
                                                )}

                                                {field.type === 'number' && (
                                                    <Input type="number" placeholder="Enter a number..." className="mt-2 h-11" />
                                                )}

                                                {field.type === 'date' && (
                                                    <Input type="date" className="mt-2 h-11" />
                                                )}

                                                {field.type === 'select' && field.options && (
                                                    <div className="space-y-2 mt-2">
                                                        {field.options.map((option) => (
                                                            <div key={option.value} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                                                                <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
                                                                <span>{option.label}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {field.type === 'grid' && field.columns && (
                                                    <div className="mt-4 overflow-x-auto">
                                                        <table className="w-full border-collapse">
                                                            <thead>
                                                                <tr className="bg-gray-50">
                                                                    {field.columns.map((col) => (
                                                                        <th key={col.id} className="border p-3 text-left font-medium">
                                                                            {col.label}
                                                                        </th>
                                                                    ))}
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {Array.from({ length: field.rows || 3 }).map((_, rowIndex) => (
                                                                    <tr key={rowIndex} className="border-b hover:bg-gray-50">
                                                                        {field.columns?.map((col) => (
                                                                            <td key={col.id} className="border p-3">
                                                                                <Input
                                                                                    placeholder={`Enter ${col.type}`}
                                                                                    type={col.type === 'number' ? 'number' : 'text'}
                                                                                    className="h-9 border-0 focus-visible:ring-0 shadow-none"
                                                                                />
                                                                            </td>
                                                                        ))}
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                            <CardFooter className="bg-gray-50 border-t">
                                <Button className="w-full h-12 text-lg">Submit Form</Button>
                            </CardFooter>
                        </Card>
                    ) : (
                        // Builder Mode
                        <>
                            {fields.length === 0 ? (
                                <Card className="border-dashed border-2 border-gray-300 h-[400px] flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-white">
                                    <div className="text-center space-y-4">
                                        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
                                            <Plus className="h-8 w-8 text-blue-600" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900">No questions yet</h3>
                                            <p className="text-gray-600 mt-1">Start building your form by adding questions</p>
                                        </div>
                                        <Button onClick={addField} className="gap-2">
                                            <Plus className="h-4 w-4" />
                                            Add First Question
                                        </Button>
                                    </div>
                                </Card>
                            ) : (
                                <div className="space-y-4">
                                    {fields.map((field, index) => (
                                        <Card
                                            key={field.id}
                                            className={`border-2 transition-all duration-200 hover:shadow-md ${activeFieldId === field.id
                                                ? 'border-blue-300 bg-gradient-to-r from-blue-50 to-blue-50/50 shadow-lg'
                                                : 'border-gray-200 hover:border-blue-200'
                                                }`}
                                            onClick={() => setActiveFieldId(field.id)}
                                        >
                                            <CardContent className="pt-6">
                                                {/* Field Header */}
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
                                                                    moveField(field.id, 'up');
                                                                }}
                                                                disabled={index === 0}
                                                            >
                                                                <ChevronUp className="h-3 w-3" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-6 w-6"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    moveField(field.id, 'down');
                                                                }}
                                                                disabled={index === fields.length - 1}
                                                            >
                                                                <ChevronDown className="h-3 w-3" />
                                                            </Button>
                                                        </div>
                                                    </div>

                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <span className="flex items-center justify-center h-6 w-6 rounded-full bg-blue-100 text-blue-700 text-sm font-medium">
                                                                {index + 1}
                                                            </span>
                                                            <Input
                                                                value={field.label}
                                                                onChange={(e) => updateField(field.id, { label: e.target.value })}
                                                                className="font-semibold text-lg border-0 p-0 h-auto focus-visible:ring-0 shadow-none"
                                                                placeholder="Question text..."
                                                                onClick={(e) => e.stopPropagation()}
                                                            />
                                                        </div>

                                                        <div className="flex flex-wrap items-center gap-4 mt-4">
                                                            {/* Field Type Selector */}
                                                            <Select
                                                                value={field.type}
                                                                onValueChange={(val) => updateField(field.id, { type: val as FieldType })}
                                                            >
                                                                <SelectTrigger className="w-[180px] h-9">
                                                                    <div className="flex items-center gap-2">
                                                                        {fieldTypeIcons[field.type]}
                                                                        <SelectValue />
                                                                    </div>
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="text">
                                                                        <div className="flex items-center gap-2">
                                                                            <Type className="h-4 w-4" />
                                                                            Text Answer
                                                                        </div>
                                                                    </SelectItem>
                                                                    <SelectItem value="number">
                                                                        <div className="flex items-center gap-2">
                                                                            <Hash className="h-4 w-4" />
                                                                            Number
                                                                        </div>
                                                                    </SelectItem>
                                                                    <SelectItem value="date">
                                                                        <div className="flex items-center gap-2">
                                                                            <Calendar className="h-4 w-4" />
                                                                            Date
                                                                        </div>
                                                                    </SelectItem>
                                                                    <SelectItem value="select">
                                                                        <div className="flex items-center gap-2">
                                                                            <List className="h-4 w-4" />
                                                                            Multiple Choice
                                                                        </div>
                                                                    </SelectItem>
                                                                    <SelectItem value="grid">
                                                                        <div className="flex items-center gap-2">
                                                                            <Table2 className="h-4 w-4" />
                                                                            Data Table / Grid
                                                                        </div>
                                                                    </SelectItem>
                                                                </SelectContent>
                                                            </Select>

                                                            {/* Required Switch */}
                                                            <div className="flex items-center gap-2">
                                                                <Switch
                                                                    id={`required-${field.id}`}
                                                                    checked={field.required}
                                                                    onCheckedChange={(checked) => updateField(field.id, { required: checked })}
                                                                />
                                                                <Label htmlFor={`required-${field.id}`} className="text-sm">
                                                                    Required
                                                                </Label>
                                                            </div>

                                                            {/* Action Buttons */}
                                                            <div className="flex items-center gap-1 ml-auto">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-8 w-8"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        duplicateField(field.id);
                                                                    }}
                                                                >
                                                                    <Copy className="h-4 w-4" />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-8 w-8 text-red-500 hover:text-red-700"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        removeField(field.id);
                                                                    }}
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Field Configuration */}
                                                <div className="ml-10 mt-4">
                                                    {field.type === 'select' && (
                                                        <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-4">
                                                            <div className="flex items-center justify-between mb-3">
                                                                <Label className="text-sm font-medium text-purple-800">Multiple Choice Options</Label>
                                                                <Badge variant="outline" className="text-xs">
                                                                    {field.options?.length || 0} options
                                                                </Badge>
                                                            </div>
                                                            <div className="space-y-2">
                                                                {field.options?.map((opt, optIdx) => (
                                                                    <div key={optIdx} className="flex items-center gap-2 group">
                                                                        <div className="h-4 w-4 rounded-full border-2 border-purple-300 flex-shrink-0" />
                                                                        <Input
                                                                            value={opt.label}
                                                                            onChange={(e) => {
                                                                                const newOpts = [...(field.options || [])];
                                                                                newOpts[optIdx] = { ...opt, label: e.target.value, value: e.target.value.toLowerCase().replace(/\s+/g, '_') };
                                                                                updateField(field.id, { options: newOpts });
                                                                            }}
                                                                            className="h-9 border-purple-200 focus:border-purple-400"
                                                                            placeholder={`Option ${optIdx + 1}`}
                                                                        />
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            className="h-9 w-9 opacity-0 group-hover:opacity-100 transition-opacity"
                                                                            onClick={() => {
                                                                                const newOpts = field.options?.filter((_, i) => i !== optIdx);
                                                                                updateField(field.id, { options: newOpts });
                                                                            }}
                                                                        >
                                                                            <Trash2 className="h-4 w-4 text-red-400" />
                                                                        </Button>
                                                                    </div>
                                                                ))}
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() => addOption(field.id)}
                                                                    className="mt-2 border-purple-300 text-purple-700 hover:bg-purple-50"
                                                                >
                                                                    <Plus className="h-4 w-4 mr-1" />
                                                                    Add Option
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {field.type === 'grid' && (
                                                        <div className="bg-cyan-50/50 border border-cyan-100 rounded-xl p-4">
                                                            <div className="flex items-center justify-between mb-4">
                                                                <div>
                                                                    <Label className="text-sm font-medium text-cyan-800">Data Grid Configuration</Label>
                                                                    <p className="text-xs text-cyan-600 mt-1">Define columns for your data table</p>
                                                                </div>
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() => addGridColumn(field.id)}
                                                                    className="border-cyan-300 text-cyan-700 hover:bg-cyan-50"
                                                                >
                                                                    <Plus className="h-4 w-4 mr-1" />
                                                                    Add Column
                                                                </Button>
                                                            </div>

                                                            <div className="space-y-3">
                                                                <div className="grid grid-cols-12 gap-3 text-xs font-medium text-cyan-700 mb-1">
                                                                    <div className="col-span-6">Column Label</div>
                                                                    <div className="col-span-4">Data Type</div>
                                                                    <div className="col-span-2"></div>
                                                                </div>

                                                                {field.columns?.map((col, colIdx) => (
                                                                    <div key={col.id} className="grid grid-cols-12 gap-3 items-center group">
                                                                        <div className="col-span-6">
                                                                            <Input
                                                                                value={col.label}
                                                                                onChange={(e) => {
                                                                                    const newCols = [...(field.columns || [])];
                                                                                    newCols[colIdx] = { ...col, label: e.target.value };
                                                                                    updateField(field.id, { columns: newCols });
                                                                                }}
                                                                                className="h-9 border-cyan-200 focus:border-cyan-400"
                                                                                placeholder={`Column ${colIdx + 1}`}
                                                                            />
                                                                        </div>
                                                                        <div className="col-span-4">
                                                                            <Select
                                                                                value={col.type}
                                                                                onValueChange={(val: any) => {
                                                                                    const newCols = [...(field.columns || [])];
                                                                                    newCols[colIdx] = { ...col, type: val };
                                                                                    updateField(field.id, { columns: newCols });
                                                                                }}
                                                                            >
                                                                                <SelectTrigger className="h-9 border-cyan-200">
                                                                                    <SelectValue />
                                                                                </SelectTrigger>
                                                                                <SelectContent>
                                                                                    <SelectItem value="text">Text</SelectItem>
                                                                                    <SelectItem value="number">Number</SelectItem>
                                                                                    <SelectItem value="date">Date</SelectItem>
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </div>
                                                                        <div className="col-span-2">
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="icon"
                                                                                className="h-9 w-9 opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-600"
                                                                                onClick={() => {
                                                                                    const newCols = field.columns?.filter((_, i) => i !== colIdx);
                                                                                    updateField(field.id, { columns: newCols });
                                                                                }}
                                                                            >
                                                                                <Trash2 className="h-4 w-4" />
                                                                            </Button>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>

                                                            <div className="flex items-center gap-4 mt-6 pt-4 border-t border-cyan-200">
                                                                <div className="flex items-center gap-2">
                                                                    <Label className="text-sm">Initial Rows:</Label>
                                                                    <Input
                                                                        type="number"
                                                                        className="w-20 h-9"
                                                                        min={1}
                                                                        max={20}
                                                                        value={field.rows || 3}
                                                                        onChange={(e) => updateField(field.id, { rows: parseInt(e.target.value) || 1 })}
                                                                    />
                                                                </div>
                                                                <Badge variant="outline" className="text-xs">
                                                                    {field.columns?.length || 0} columns × {field.rows || 3} rows
                                                                </Badge>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </>
                    )}

                    {/* Add Question Button */}
                    {!previewMode && (
                        <div className="flex justify-center py-6">
                            <Button
                                onClick={addField}
                                variant="outline"
                                className="gap-2 border-dashed border-2 hover:border-solid h-14 w-full max-w-md"
                            >
                                <div className="rounded-full bg-blue-100 p-1">
                                    <Plus className="h-5 w-5 text-blue-600" />
                                </div>
                                <span className="font-medium">Add New Question</span>
                            </Button>
                        </div>
                    )}
                </div>
            </div>


            {/* Sticky Action Bar */}
            <div className="sticky bottom-6 bg-white/95 backdrop-blur-lg border border-gray-200 rounded-2xl shadow-xl p-4 flex justify-between items-center">
                <div>
                    <Button
                        variant="ghost"
                        onClick={() => router.back()}
                        className="gap-2"
                    >
                        ← Back
                    </Button>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-sm text-gray-600">
                        <span className="font-medium">{fields.length}</span> questions
                        {fields.some(f => f.required) && (
                            <span className="ml-2 text-red-500">
                                ({fields.filter(f => f.required).length} required)
                            </span>
                        )}
                    </div>
                    <Button
                        onClick={saveForm}
                        disabled={loading || fields.length === 0}
                        className="gap-2 px-8 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                    >
                        {loading ? (
                            <>
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                Saving...
                            </>
                        ) : (
                            'Save & Publish Form'
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}