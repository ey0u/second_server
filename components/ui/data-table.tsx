"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    ChevronLeft,
    ChevronRight,
    Search,
    ChevronsLeft,
    ChevronsRight,
    Download,
    RefreshCw
} from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface Column<T> {
    key: string;
    header: string;
    render?: (item: T, index: number) => React.ReactNode;
    className?: string;
}

interface DataTableProps<T> {
    data: T[];
    columns: Column<T>[];
    searchKeys?: string[];
    itemsPerPage?: number;
    showControls?: boolean;
    onRefresh?: () => void;
    onExport?: () => void;
    onRowClick?: (item: T) => void;
}

export function DataTable<T extends Record<string, any>>({
    data,
    columns,
    searchKeys = [],
    itemsPerPage: defaultItemsPerPage = 10,
    showControls = true,
    onRefresh,
    onExport,
    onRowClick,
}: DataTableProps<T>) {
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(defaultItemsPerPage);

    const filteredData = useMemo(() => {
        if (!searchTerm) return data;
        return data.filter((item) =>
            searchKeys.some((key) =>
                String(item[key]).toLowerCase().includes(searchTerm.toLowerCase())
            )
        );
    }, [data, searchTerm, searchKeys]);

    const totalPages = Math.max(1, Math.ceil(filteredData.length / itemsPerPage));
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, filteredData.length);
    const paginatedData = filteredData.slice(startIndex, endIndex);

    const handleItemsPerPageChange = (value: string) => {
        setItemsPerPage(parseInt(value));
        setCurrentPage(1);
    };

    const goToPage = (page: number) => {
        setCurrentPage(Math.max(1, Math.min(totalPages, page)));
    };

    const renderPaginationButtons = () => {
        const buttons: (number | string)[] = [];
        const maxVisibleButtons = 5;

        if (totalPages <= maxVisibleButtons) {
            for (let i = 1; i <= totalPages; i++) buttons.push(i);
        } else {
            buttons.push(1);
            let start = Math.max(2, currentPage - 1);
            let end = Math.min(totalPages - 1, currentPage + 1);
            if (currentPage <= 3) end = Math.min(5, totalPages - 1);
            else if (currentPage >= totalPages - 2) start = Math.max(totalPages - 4, 2);
            if (start > 2) buttons.push('...');
            for (let i = start; i <= end; i++) buttons.push(i);
            if (end < totalPages - 1) buttons.push('...');
            if (totalPages > 1) buttons.push(totalPages);
        }
        return buttons;
    };

    return (
        <div className="space-y-4">
            {/* Header Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                            className="pl-9 w-full sm:w-64 bg-white border-slate-200 focus-visible:ring-blue-500"
                        />
                    </div>
                    {onRefresh && (
                        <Button variant="outline" size="icon" onClick={onRefresh} className="h-10 w-10 border-slate-200 hover:bg-slate-50">
                            <RefreshCw className="h-4 w-4" />
                        </Button>
                    )}
                    {onExport && (
                        <Button variant="outline" size="icon" onClick={onExport} className="h-10 w-10 border-slate-200 hover:bg-slate-50">
                            <Download className="h-4 w-4" />
                        </Button>
                    )}
                </div>

                <div className="flex items-center gap-2 text-sm">
                    <span className="text-slate-500">Show</span>
                    <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange}>
                        <SelectTrigger className="w-20 h-9 border-slate-200">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {[5, 10, 25, 50, 100].map(n => (
                                <SelectItem key={n} value={n.toString()}>{n}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <span className="text-slate-500">entries</span>
                </div>
            </div>

            {/* Results Summary */}
            <div className="text-xs text-slate-400">
                Showing {filteredData.length === 0 ? 0 : startIndex + 1}–{endIndex} of {filteredData.length} entries
                {searchTerm && <span className="ml-1">(filtered from {data.length} total)</span>}
            </div>

            {/* ──── Table Header (sticky) ──── */}
            <div className="rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    {/* Header row */}
                    <div className="bg-gradient-to-r from-slate-800 to-slate-700 text-white px-1">
                        <div className="flex items-center">
                            {columns.map((column) => (
                                <div
                                    key={column.key}
                                    className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider flex-shrink-0 ${column.className || 'flex-1 min-w-[120px]'}`}
                                >
                                    {column.header}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ──── Card-like Rows ──── */}
                    <div className="space-y-2 p-2 bg-slate-50/50">
                        {paginatedData.length === 0 ? (
                            <div className="flex flex-col items-center gap-3 py-16 text-slate-400">
                                <Search className="h-12 w-12 opacity-20" />
                                <p className="text-base font-medium">No data found</p>
                                {searchTerm && <p className="text-sm">No results for &quot;{searchTerm}&quot;</p>}
                            </div>
                        ) : (
                            paginatedData.map((item, index) => (
                                <div
                                    key={index}
                                    onClick={() => onRowClick?.(item)}
                                    className={`
                                        flex items-center
                                        bg-white
                                        rounded-xl
                                        shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]
                                        hover:shadow-[0_4px_12px_rgba(0,0,0,0.08),0_2px_4px_rgba(0,0,0,0.04)]
                                        hover:-translate-y-[1px]
                                        border border-slate-100
                                        hover:border-slate-200
                                        transition-all duration-200 ease-out
                                        group
                                        ${onRowClick ? 'cursor-pointer' : ''}
                                    `}
                                >
                                    {columns.map((column) => (
                                        <div
                                            key={column.key}
                                            className={`px-4 py-3.5 flex-shrink-0 ${column.className || 'flex-1 min-w-[120px]'}`}
                                        >
                                            {column.render
                                                ? column.render(item, startIndex + index)
                                                : <span className="text-sm text-slate-700">{item[column.key]}</span>
                                            }
                                        </div>
                                    ))}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                    <div className="text-sm text-slate-500">
                        Page <span className="font-semibold text-slate-700">{currentPage}</span> of{" "}
                        <span className="font-semibold text-slate-700">{totalPages}</span>
                    </div>

                    <div className="flex items-center gap-1">
                        <Button variant="outline" size="icon" onClick={() => goToPage(1)} disabled={currentPage === 1} className="h-8 w-8 border-slate-200">
                            <ChevronsLeft className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="icon" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} className="h-8 w-8 border-slate-200">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>

                        <div className="flex items-center gap-1 mx-1">
                            {renderPaginationButtons().map((page, index) => (
                                page === '...' ? (
                                    <span key={`ellipsis-${index}`} className="px-1.5 text-slate-400 text-sm">…</span>
                                ) : (
                                    <Button
                                        key={page}
                                        variant={currentPage === page ? "default" : "outline"}
                                        size="icon"
                                        onClick={() => goToPage(page as number)}
                                        className={`h-8 w-8 text-sm ${currentPage === page
                                            ? 'bg-slate-800 hover:bg-slate-700 shadow-sm'
                                            : 'border-slate-200 hover:bg-slate-50'
                                            }`}
                                    >
                                        {page}
                                    </Button>
                                )
                            ))}
                        </div>

                        <Button variant="outline" size="icon" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages} className="h-8 w-8 border-slate-200">
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="icon" onClick={() => goToPage(totalPages)} disabled={currentPage === totalPages} className="h-8 w-8 border-slate-200">
                            <ChevronsRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            )}

            {/* Footer */}
            {filteredData.length > 0 && (
                <div className="text-[11px] text-slate-400 text-center pt-3 border-t border-slate-100">
                    {filteredData.length} {filteredData.length === 1 ? 'record' : 'records'} found
                </div>
            )}
        </div>
    );
}
