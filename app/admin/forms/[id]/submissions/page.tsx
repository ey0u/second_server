"use client";

import { useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
    Calendar,
    User,
    MapPin,
    FileText,
    ArrowLeft,
    CheckCircle,
    XCircle,
    AlertCircle,
    Clock,
    Download,
    BarChart,
    Eye,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Submission {
    id: string;
    status: string;
    submittedAt: string;
    submittedBy: {
        name: string | null;
        region: string | null;
    };
    comments?: any[];
}

interface Form {
    id: string;
    title: string;
}

export default function FormSubmissionsPage({
    params
}: {
    params: Promise<{ id: string }>
}) {
    const [formId, setFormId] = useState<string>("");
    const [form, setForm] = useState<Form | null>(null);
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [statusFilter, setStatusFilter] = useState<string>("all");

    useEffect(() => {
        async function loadParams() {
            const resolvedParams = await params;
            setFormId(resolvedParams.id);
        }
        loadParams();
    }, [params]);

    useEffect(() => {
        if (!formId) return;

        async function fetchData() {
            setLoading(true);
            try {
                const [formRes, submissionsRes] = await Promise.all([
                    fetch(`/api/forms/${formId}`).catch(() => null),
                    fetch(`/api/submissions?formId=${formId}`).catch(() => null)
                ]);

                if (formRes?.ok) {
                    const formData = await formRes.json();
                    setForm(formData);
                }

                if (submissionsRes?.ok) {
                    const submissionsData = await submissionsRes.json();
                    setSubmissions(submissionsData);
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [formId]);

    // Status counts for summary
    const statusCounts = {
        PENDING: submissions.filter(s => s.status === 'PENDING').length,
        APPROVED: submissions.filter(s => s.status === 'APPROVED').length,
        REJECTED: submissions.filter(s => s.status === 'REJECTED').length,
        REQUEST_CHANGES: submissions.filter(s => s.status === 'REQUEST_CHANGES').length,
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'APPROVED': return <CheckCircle className="h-4 w-4" />;
            case 'REJECTED': return <XCircle className="h-4 w-4" />;
            case 'REQUEST_CHANGES': return <AlertCircle className="h-4 w-4" />;
            default: return <Clock className="h-4 w-4" />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'APPROVED': return "bg-green-50 text-green-700 border-green-200";
            case 'REJECTED': return "bg-red-50 text-red-700 border-red-200";
            case 'REQUEST_CHANGES': return "bg-amber-50 text-amber-700 border-amber-200";
            default: return "bg-blue-50 text-blue-700 border-blue-200";
        }
    };

    // Filter submissions by status
    const filteredSubmissions = useMemo(() => {
        if (statusFilter === "all") {
            return submissions;
        }
        return submissions.filter(s => s.status === statusFilter.toUpperCase());
    }, [submissions, statusFilter]);

    // Pagination logic
    const totalPages = Math.max(1, Math.ceil(filteredSubmissions.length / itemsPerPage));
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, filteredSubmissions.length);
    const paginatedSubmissions = filteredSubmissions.slice(startIndex, endIndex);

    // Reset to first page when filter or items per page changes
    useEffect(() => {
        setCurrentPage(1);
    }, [statusFilter, itemsPerPage]);

    const goToPage = (page: number) => {
        setCurrentPage(Math.max(1, Math.min(totalPages, page)));
    };

    const renderPaginationButtons = () => {
        const buttons: (number | string)[] = [];
        const maxVisibleButtons = 5;

        if (totalPages <= maxVisibleButtons) {
            for (let i = 1; i <= totalPages; i++) {
                buttons.push(i);
            }
        } else {
            buttons.push(1);
            let start = Math.max(2, currentPage - 1);
            let end = Math.min(totalPages - 1, currentPage + 1);

            if (currentPage <= 3) {
                end = Math.min(5, totalPages - 1);
            } else if (currentPage >= totalPages - 2) {
                start = Math.max(totalPages - 4, 2);
            }

            if (start > 2) {
                buttons.push('...');
            }

            for (let i = start; i <= end; i++) {
                buttons.push(i);
            }

            if (end < totalPages - 1) {
                buttons.push('...');
            }

            if (totalPages > 1) {
                buttons.push(totalPages);
            }
        }

        return buttons;
    };

    return (
        <div className="min-h-screen bg-gradient-to-b to-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header Section */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <Link href="/admin">
                                <Button variant="ghost" size="icon" className="h-9 w-9">
                                    <ArrowLeft className="h-4 w-4" />
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                                    {form?.title || "Loading..."}
                                </h1>
                                <p className="text-gray-500 mt-1 flex items-center gap-2">
                                    <FileText className="h-4 w-4" />
                                    Form Submissions
                                </p>
                            </div>
                        </div>
                        {/* <div className="flex items-center gap-3">
                            <Button variant="outline" className="gap-2">
                                <Download className="h-4 w-4" />
                                Export
                            </Button>
                            <Button variant="outline" className="gap-2">
                                <BarChart className="h-4 w-4" />
                                Analytics
                            </Button>
                        </div> */}
                    </div>

                    {/* Stats Cards */}
                    <div className="mb-6">
                        <div className="flex flex-wrap gap-3">
                            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border flex-1 min-w-[200px]">
                                <div className="flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-blue-600" />
                                    <span className="text-sm font-medium">Total Submissions</span>
                                </div>
                                <span className="text-xl font-bold">{submissions.length}</span>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border flex-1 min-w-[200px]">
                                <div className="flex items-center gap-2">
                                    <Clock className="h-4 w-4 text-amber-600" />
                                    <span className="text-sm font-medium">Pending Review</span>
                                </div>
                                <span className="text-xl font-bold text-amber-600">{statusCounts.PENDING}</span>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border flex-1 min-w-[200px]">
                                <div className="flex items-center gap-2">
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                    <span className="text-sm font-medium">Approved</span>
                                </div>
                                <span className="text-xl font-bold text-green-600">{statusCounts.APPROVED}</span>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border flex-1 min-w-[200px]">
                                <div className="flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-red-600" />
                                    <span className="text-sm font-medium">Changes Needed</span>
                                </div>
                                <span className="text-xl font-bold text-red-600">{statusCounts.REQUEST_CHANGES}</span>
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <Card className="border shadow-lg border-none ">
                        <CardHeader className="pb-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <CardTitle className="text-xl">All Submissions</CardTitle>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Review and manage all submissions for this form
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full sm:w-auto">
                                        <TabsList className="h-9">
                                            <TabsTrigger value="all" className="text-xs px-3">
                                                All ({submissions.length})
                                            </TabsTrigger>
                                            <TabsTrigger value="pending" className="text-xs px-3 gap-1.5">
                                                <Clock className="h-3 w-3" />
                                                Pending ({statusCounts.PENDING})
                                            </TabsTrigger>
                                            <TabsTrigger value="approved" className="text-xs px-3 gap-1.5">
                                                <CheckCircle className="h-3 w-3" />
                                                Approved ({statusCounts.APPROVED})
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </div>
                            </div>
                        </CardHeader>

                        <Separator />

                        <CardContent className="p-0">
                            {loading ? (
                                <div className="text-center py-12">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                                    <p className="text-sm text-gray-500 mt-4">Loading submissions...</p>
                                </div>
                            ) : submissions.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="h-16 w-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                                        <FileText className="h-8 w-8 text-gray-400" />
                                    </div>
                                    <h3 className="font-semibold text-gray-900 mb-2">No submissions yet</h3>
                                    <p className="text-sm text-gray-500 max-w-xs mx-auto">
                                        Share the form link to start collecting responses
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="divide-y">
                                        {paginatedSubmissions.map((submission) => (
                                        <div
                                            key={submission.id}
                                            className="p-4 hover:bg-gray-50/50 transition-colors"
                                        >
                                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                                {/* User Info */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start gap-3">
                                                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                                            <User className="h-4 w-4 text-blue-600" />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                                                <h3 className="font-semibold text-gray-900 truncate">
                                                                    {submission.submittedBy.name}
                                                                </h3>
                                                                <Badge
                                                                    variant="outline"
                                                                    className={`px-2 py-0.5 text-xs rounded-full border font-medium gap-1.5 ${getStatusColor(submission.status)}`}
                                                                >
                                                                    {getStatusIcon(submission.status)}
                                                                    {submission.status.replace("_", " ")}
                                                                </Badge>
                                                            </div>

                                                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                                                                <span className="flex items-center gap-1">
                                                                    <MapPin className="h-3 w-3" />
                                                                    {submission.submittedBy.region}
                                                                </span>
                                                                <span className="flex items-center gap-1">
                                                                    <Calendar className="h-3 w-3" />
                                                                    {new Date(submission.submittedAt).toLocaleDateString('en-US', {
                                                                        month: 'short',
                                                                        day: 'numeric',
                                                                        year: 'numeric'
                                                                    })}
                                                                </span>
                                                            </div>

                                                            {submission.comments && (
                                                                <div className="mt-3">
                                                                    <p className="text-sm text-gray-600 line-clamp-2">
                                                                        <span className="font-medium">Note: </span>
                                                                        {submission.comments}
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className="flex items-center justify-between sm:justify-end gap-3">
                                                    <div className="hidden sm:block text-sm text-gray-400">
                                                        {new Date(submission.submittedAt).toLocaleTimeString('en-US', {
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </div>
                                                    <Link href={`/admin/submissions/${submission.id}`}>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="gap-2"
                                                        >
                                                            <Eye className="h-3.5 w-3.5" />
                                                            View
                                                        </Button>
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                        ))}
                                    </div>

                                    {/* Pagination Controls */}
                                    {totalPages > 1 && (
                                        <div className="border-t border-slate-200 bg-slate-50/50 px-4 py-3">
                                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-sm text-slate-600">Items per page:</span>
                                                    <Select
                                                        value={itemsPerPage.toString()}
                                                        onValueChange={(value) => setItemsPerPage(parseInt(value))}
                                                    >
                                                        <SelectTrigger className="w-20 h-8">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="10">10</SelectItem>
                                                            <SelectItem value="25">25</SelectItem>
                                                            <SelectItem value="50">50</SelectItem>
                                                            <SelectItem value="100">100</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <span className="text-sm text-slate-500">
                                                        Showing {startIndex + 1} - {endIndex} of {filteredSubmissions.length}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-1">
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        onClick={() => goToPage(1)}
                                                        disabled={currentPage === 1}
                                                        className="h-8 w-8"
                                                    >
                                                        <ChevronsLeft className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        onClick={() => goToPage(currentPage - 1)}
                                                        disabled={currentPage === 1}
                                                        className="h-8 w-8"
                                                    >
                                                        <ChevronLeft className="h-4 w-4" />
                                                    </Button>

                                                    <div className="flex items-center gap-1 mx-1">
                                                        {renderPaginationButtons().map((page, index) =>
                                                            page === '...' ? (
                                                                <span key={`ellipsis-${index}`} className="px-1.5 text-slate-400 text-sm">
                                                                    …
                                                                </span>
                                                            ) : (
                                                                <Button
                                                                    key={page}
                                                                    variant={currentPage === page ? "default" : "outline"}
                                                                    size="icon"
                                                                    onClick={() => goToPage(page as number)}
                                                                    className={`h-8 w-8 text-sm ${
                                                                        currentPage === page
                                                                            ? 'bg-gradient-to-r from-yellow-500 to-blue-600 hover:from-yellow-600 hover:to-blue-700 text-white shadow-sm'
                                                                            : 'border-slate-200 hover:bg-slate-50'
                                                                    }`}
                                                                >
                                                                    {page}
                                                                </Button>
                                                            )
                                                        )}
                                                    </div>

                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        onClick={() => goToPage(currentPage + 1)}
                                                        disabled={currentPage === totalPages}
                                                        className="h-8 w-8"
                                                    >
                                                        <ChevronRight className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        onClick={() => goToPage(totalPages)}
                                                        disabled={currentPage === totalPages}
                                                        className="h-8 w-8"
                                                    >
                                                        <ChevronsRight className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}