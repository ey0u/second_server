"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Download, Filter, FileText, Users, Calendar, BarChart } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function FormReportsPage() {
    const params = useParams();
    const formId = params?.id as string;
    const router = useRouter();
    const [allData, setAllData] = useState<any[]>([]);
    const [uniqueData, setUniqueData] = useState<any[]>([]);
    const [formInfo, setFormInfo] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!formId) return;

        // Fetch form details and responses
        Promise.all([
            fetch(`/api/forms/${formId}`).then(res => res.json()),
            fetch(`/api/responses?formId=${formId}`).then(res => res.json())
        ]).then(([formData, responses]) => {
            setFormInfo(formData);
            setAllData(responses);

            // Deduplicate responses for the table list
            // For grid items, we only want ONE row per submission+fieldId
            const processed = responses.reduce((acc: any[], current: any) => {
                const isDuplicate = acc.find(item =>
                    item.submissionId === current.submissionId &&
                    item.fieldId === current.fieldId
                );

                if (!isDuplicate) {
                    acc.push(current);
                }
                return acc;
            }, []);

            setUniqueData(processed);
            setLoading(false);
        });
    }, [formId]);

    console.log("form", formInfo)
    const columns = [
        {
            key: "user",
            header: "User",
            render: (item: any) => (
                <div className="flex flex-col">
                    <span className="font-medium">{item.submission?.submittedBy?.name || "Anonymous"}</span>
                    <span className="text-xs text-slate-500">
                        {item.submission?.submittedBy?.email || "No email"}
                    </span>
                </div>
            ),
        },
        {
            key: "region",
            header: "Region",
            render: (item: any) => (
                <Badge variant="outline" className="bg-slate-50 uppercase text-xs">
                    {item.region || "Global"}
                </Badge>
            ),
        },
        {
            key: "question",
            header: "Question",
            render: (item: any) => (
                <div className="max-w-[250px]" title={item.fieldLabel}>
                    <div className="font-medium text-sm">{item.fieldLabel}</div>
                    <div className="text-xs text-slate-500">{item.fieldType}</div>
                </div>
            ),
        },
        {
            key: "response",
            header: "Response",
            render: (item: any) => {
                if (item.fieldType === "grid") {
                    const gridResponses = allData.filter(d =>
                        d.submissionId === item.submissionId &&
                        d.fieldId === item.fieldId &&
                        d.fieldType === "grid"
                    ).sort((a, b) => {
                        if (a.rowIndex !== b.rowIndex) return a.rowIndex - b.rowIndex;
                        return (a.columnLabel || "").localeCompare(b.columnLabel || "");
                    });

                    return (
                        <div className="space-y-1">
                            {gridResponses.map((gridItem, idx) => (
                                <div key={idx} className="flex gap-2 text-sm">
                                    <span className="text-slate-500 min-w-[80px]">
                                        {gridItem.columnLabel}:
                                    </span>
                                    <span className="font-medium">
                                        {gridItem.numericValue ?? gridItem.textValue ?? gridItem.dateValue}
                                    </span>
                                </div>
                            ))}
                        </div>
                    );
                }
                return (
                    <span className="font-medium text-blue-700">
                        {item.numericValue ?? item.textValue ??
                            (item.dateValue ? new Date(item.dateValue).toLocaleDateString() : "-")}
                    </span>
                );
            },
        },
        {
            key: "submittedAt",
            header: "Submitted",
            render: (item: any) => (
                <div className="text-sm text-slate-500">
                    {new Date(item.submittedAt).toLocaleString()}
                </div>
            ),
        },
        {
            key: "status",
            header: "Status",
            render: (item: any) => (
                <Badge variant={item.approvedAt ? "default" : "secondary"} className="text-xs">
                    {item.approvedAt ? "Approved" : "Pending"}
                </Badge>
            ),
        },
    ];

    const summaryStats = {
        totalResponses: new Set(allData.map(d => d.submissionId)).size,
        totalFields: allData.length,
        uniqueUsers: new Set(allData.map(d => d.userId)).size,
        lastSubmission: allData.length > 0
            ? new Date(Math.max(...allData.map(d => new Date(d.submittedAt).getTime())))
            : null,
    };

    if (loading) {
        return (
            <div className="p-8 flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!formInfo) {
        return (
            <div className="p-8">
                <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                    <h2 className="text-xl font-medium text-slate-900 mb-2">Form not found</h2>
                    <p className="text-slate-500 mb-6">The form you're looking for doesn't exist.</p>
                    <Button onClick={() => router.back()}>
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Go Back
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.back()}
                        className="mb-2 -ml-2"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Forms
                    </Button>
                    <h1 className="text-2xl font-bold text-slate-900">{formInfo.title}</h1>
                    {formInfo.description && (
                        <p className="text-slate-500 mt-1">{formInfo.description}</p>
                    )}
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="gap-2">
                        <Download className="h-4 w-4" />
                        Export CSV
                    </Button>
                    <Button variant="outline" size="sm" className="gap-2">
                        <Filter className="h-4 w-4" />
                        Filter
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>
                        <Users className="h-4 w-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summaryStats.totalResponses}</div>
                        <p className="text-xs text-slate-500">Unique form submissions</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Responses</CardTitle>
                        <FileText className="h-4 w-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summaryStats.totalFields}</div>
                        <p className="text-xs text-slate-500">Individual field responses</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Unique Users</CardTitle>
                        <Users className="h-4 w-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summaryStats.uniqueUsers}</div>
                        <p className="text-xs text-slate-500">Different respondents</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Last Submission</CardTitle>
                        <Calendar className="h-4 w-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {summaryStats.lastSubmission
                                ? summaryStats.lastSubmission.toLocaleDateString()
                                : "N/A"}
                        </div>
                        <p className="text-xs text-slate-500">Most recent response</p>
                    </CardContent>
                </Card>
            </div>

            {/* Tabs for different views */}
            <Tabs defaultValue="responses" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="responses" className="gap-2">
                        <FileText className="h-4 w-4" />
                        All Responses
                    </TabsTrigger>
                    <TabsTrigger value="analytics" className="gap-2">
                        <BarChart className="h-4 w-4" />
                        Analytics
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="responses">
                    <DataTable
                        data={uniqueData}
                        columns={columns}
                        searchKeys={["fieldLabel", "userId", "textValue", "region", "submission.submittedBy.name"]}
                        itemsPerPage={10}
                    />
                </TabsContent>

                <TabsContent value="analytics">
                    <Card>
                        <CardHeader>
                            <CardTitle>Analytics View</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-slate-500">Analytics dashboard coming soon...</p>
                            {/* You can add charts, graphs, etc. here */}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}