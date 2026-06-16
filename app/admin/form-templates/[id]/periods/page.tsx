"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, ArrowLeft, ToggleLeft, ToggleRight, Calendar } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface Period {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    isActive: boolean;
    _count: {
        submissions: number;
    };
}

export default function PeriodsPage() {
    const params = useParams();
    const router = useRouter();
    const templateId = params.id as string;

    const [periods, setPeriods] = useState<Period[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newPeriod, setNewPeriod] = useState({
        name: "",
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        isActive: true,
    });

    useEffect(() => {
        loadPeriods();
    }, [templateId]);

    const loadPeriods = async () => {
        try {
            const response = await fetch(`/api/form-templates/${templateId}/periods`);
            if (response.ok) {
                const data = await response.json();
                setPeriods(data);
            }
        } catch (error) {
            console.error("Error loading periods:", error);
        } finally {
            setLoading(false);
        }
    };

    const addPeriod = async () => {
        if (!newPeriod.name) {
            toast.error("Period name is required");
            return;
        }

        try {
            const response = await fetch(`/api/form-templates/${templateId}/periods`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newPeriod),
            });

            if (response.ok) {
                toast.success("Period created successfully");
                setNewPeriod({
                    name: "",
                    startDate: new Date().toISOString().split('T')[0],
                    endDate: new Date().toISOString().split('T')[0],
                    isActive: true,
                });
                setShowAddForm(false);
                loadPeriods();
            } else {
                toast.error("Failed to create period");
            }
        } catch (error) {
            console.error("Error creating period:", error);
            toast.error("Failed to create period");
        }
    };

    const deletePeriod = async (periodId: string, periodName: string) => {
        if (!confirm(`Are you sure you want to delete "${periodName}"?`)) {
            return;
        }

        try {
            const response = await fetch(`/api/form-templates/${templateId}/periods/${periodId}`, {
                method: "DELETE",
            });

            if (response.ok) {
                toast.success("Period deleted successfully");
                loadPeriods();
            } else {
                const data = await response.json();
                if (response.status === 403) {
                    toast.error("Cannot delete period", {
                        description: `This period has ${data.submissionCount} submission${data.submissionCount > 1 ? 's' : ''}`,
                    });
                } else {
                    toast.error("Failed to delete period");
                }
            }
        } catch (error) {
            console.error("Error deleting period:", error);
            toast.error("Failed to delete period");
        }
    };

    const toggleActive = async (periodId: string, currentStatus: boolean) => {
        try {
            const response = await fetch(`/api/form-templates/${templateId}/periods/${periodId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isActive: !currentStatus }),
            });

            if (response.ok) {
                toast.success(`Period ${!currentStatus ? 'activated' : 'deactivated'}`);
                loadPeriods();
            } else {
                toast.error("Failed to update period");
            }
        } catch (error) {
            console.error("Error updating period:", error);
            toast.error("Failed to update period");
        }
    };

    if (loading) {
        return <div className="p-8">Loading periods...</div>;
    }

    return (
        <div className="space-y-6 p-8">
            <div className="flex items-center gap-4">
                <Button variant="outline" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                </Button>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Period Management</h1>
                    <p className="text-gray-600 mt-1">Manage submission periods for this form template</p>
                </div>
            </div>

            <div className="flex justify-end">
                <Button onClick={() => setShowAddForm(!showAddForm)} className="gap-2">
                    <Plus className="h-4 w-4" />
                    {showAddForm ? "Cancel" : "Add Period"}
                </Button>
            </div>

            {showAddForm && (
                <Card className="border-2 border-dashed border-blue-200 bg-blue-50">
                    <CardHeader>
                        <CardTitle className="text-lg">Create New Period</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Period Name</Label>
                            <Input
                                value={newPeriod.name}
                                onChange={(e) => setNewPeriod({ ...newPeriod, name: e.target.value })}
                                placeholder="e.g., January 2026, Q1 2026"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Start Date</Label>
                                <Input
                                    type="date"
                                    value={newPeriod.startDate}
                                    onChange={(e) => setNewPeriod({ ...newPeriod, startDate: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>End Date</Label>
                                <Input
                                    type="date"
                                    value={newPeriod.endDate}
                                    onChange={(e) => setNewPeriod({ ...newPeriod, endDate: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="isActive"
                                checked={newPeriod.isActive}
                                onChange={(e) => setNewPeriod({ ...newPeriod, isActive: e.target.checked })}
                                className="h-4 w-4"
                            />
                            <Label htmlFor="isActive">Active immediately</Label>
                        </div>
                        <div className="flex gap-2 pt-2">
                            <Button onClick={addPeriod} className="flex-1">
                                Create Period
                            </Button>
                            <Button variant="outline" onClick={() => setShowAddForm(false)}>
                                Cancel
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {periods.length === 0 ? (
                <Card className="border-dashed border-2 border-gray-300 h-[300px] flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-white">
                    <div className="text-center space-y-4">
                        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
                            <Calendar className="h-8 w-8 text-blue-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">No periods yet</h3>
                            <p className="text-gray-600 mt-1">Create your first period to start collecting submissions</p>
                        </div>
                        <Button onClick={() => setShowAddForm(true)} className="gap-2">
                            <Plus className="h-4 w-4" />
                            Create First Period
                        </Button>
                    </div>
                </Card>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {periods.map((period) => (
                        <Card key={period.id} className={`hover:shadow-lg transition-shadow ${!period.isActive ? 'opacity-60' : ''}`}>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <CardTitle className="text-lg">{period.name}</CardTitle>
                                        <CardDescription className="mt-1">
                                            {new Date(period.startDate).toLocaleDateString()} - {new Date(period.endDate).toLocaleDateString()}
                                        </CardDescription>
                                    </div>
                                    <Badge variant={period.isActive ? "default" : "secondary"}>
                                        {period.isActive ? "Active" : "Inactive"}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">Submissions:</span>
                                    <span className="font-semibold">{period._count.submissions}</span>
                                </div>
                                <div className="flex gap-2 pt-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => toggleActive(period.id, period.isActive)}
                                        className="flex-1 gap-2"
                                    >
                                        {period.isActive ? (
                                            <>
                                                <ToggleLeft className="h-4 w-4" />
                                                Deactivate
                                            </>
                                        ) : (
                                            <>
                                                <ToggleRight className="h-4 w-4" />
                                                Activate
                                            </>
                                        )}
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => deletePeriod(period.id, period.name)}
                                        disabled={period._count.submissions > 0}
                                        className="gap-2"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
