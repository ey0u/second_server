"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  ChevronsLeft, 
  ChevronsRight,
  Filter,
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
}

export function DataTable<T extends Record<string, any>>({
    data,
    columns,
    searchKeys = [],
    itemsPerPage: defaultItemsPerPage = 10,
    showControls = true,
    onRefresh,
    onExport,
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

    // Reset to first page when items per page changes
    const handleItemsPerPageChange = (value: string) => {
        const newItemsPerPage = parseInt(value);
        setItemsPerPage(newItemsPerPage);
        setCurrentPage(1);
    };

    const goToPage = (page: number) => {
        setCurrentPage(Math.max(1, Math.min(totalPages, page)));
    };

    const renderPaginationButtons = () => {
        const buttons = [];
        const maxVisibleButtons = 5;
        
        if (totalPages <= maxVisibleButtons) {
            // Show all pages
            for (let i = 1; i <= totalPages; i++) {
                buttons.push(i);
            }
        } else {
            // Show first, last, and pages around current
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
        <div className="space-y-4">
            {/* Header Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="pl-9 w-full sm:w-64"
                        />
                    </div>
                    {onRefresh && (
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={onRefresh}
                            className="h-10 w-10"
                        >
                            <RefreshCw className="h-4 w-4" />
                        </Button>
                    )}
                    {onExport && (
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={onExport}
                            className="h-10 w-10"
                        >
                            <Download className="h-4 w-4" />
                        </Button>
                    )}
                </div>
                
                <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-500">Showing</span>
                    <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange}>
                        <SelectTrigger className="w-20">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="5">5</SelectItem>
                            <SelectItem value="10">10</SelectItem>
                            <SelectItem value="25">25</SelectItem>
                            <SelectItem value="50">50</SelectItem>
                            <SelectItem value="100">100</SelectItem>
                        </SelectContent>
                    </Select>
                    <span className="text-gray-500">entries</span>
                </div>
            </div>

            {/* Results Summary */}
            <div className="text-sm text-gray-500">
                Showing {filteredData.length === 0 ? 0 : startIndex + 1} to {endIndex} of {filteredData.length} entries
                {searchTerm && (
                    <span className="ml-2">
                        (filtered from {data.length} total entries)
                    </span>
                )}
            </div>

            {/* Table */}
            <div className="border rounded-lg overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gradient-to-r from-slate-50 to-gray-50 hover:bg-gray-50">
                                {columns.map((column) => (
                                    <TableHead 
                                        key={column.key} 
                                        className={`font-semibold text-gray-700 ${column.className || ''}`}
                                    >
                                        {column.header}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paginatedData.length === 0 ? (
                                <TableRow>
                                    <TableCell 
                                        colSpan={columns.length} 
                                        className="text-center py-12 text-gray-400"
                                    >
                                        <div className="flex flex-col items-center gap-2">
                                            <Search className="h-12 w-12 opacity-20" />
                                            <p className="text-lg font-medium">No data found</p>
                                            {searchTerm && (
                                                <p className="text-sm">
                                                    No results for "{searchTerm}"
                                                </p>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedData.map((item, index) => (
                                    <TableRow 
                                        key={index} 
                                        className={`
                                            hover:bg-slate-50/80 
                                            transition-colors
                                            ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}
                                        `}
                                    >
                                        {columns.map((column) => (
                                            <TableCell 
                                                key={column.key}
                                                className={`py-3 ${column.className || ''}`}
                                            >
                                                {column.render 
                                                    ? column.render(item, index) 
                                                    : item[column.key]
                                                }
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2">
                    <div className="text-sm text-gray-500">
                        Page {currentPage} of {totalPages}
                    </div>
                    
                    <div className="flex items-center gap-1">
                        {/* First Page */}
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => goToPage(1)}
                            disabled={currentPage === 1}
                            className="h-8 w-8"
                        >
                            <ChevronsLeft className="h-4 w-4" />
                        </Button>
                        
                        {/* Previous Page */}
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => goToPage(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="h-8 w-8"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        
                        {/* Page Numbers */}
                        <div className="flex items-center gap-1 mx-2">
                            {renderPaginationButtons().map((page, index) => (
                                page === '...' ? (
                                    <span key={`ellipsis-${index}`} className="px-2 text-gray-400">
                                        ...
                                    </span>
                                ) : (
                                    <Button
                                        key={page}
                                        variant={currentPage === page ? "default" : "outline"}
                                        size="icon"
                                        onClick={() => goToPage(page as number)}
                                        className={`
                                            h-8 w-8 
                                            ${currentPage === page 
                                                ? 'bg-blue-600 hover:bg-blue-700' 
                                                : ''
                                            }
                                        `}
                                    >
                                        {page}
                                    </Button>
                                )
                            ))}
                        </div>
                        
                        {/* Next Page */}
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => goToPage(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="h-8 w-8"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                        
                        {/* Last Page */}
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
            )}

            {/* Footer Summary */}
            {filteredData.length > 0 && (
                <div className="text-xs text-gray-400 text-center pt-2 border-t">
                    {filteredData.length} {filteredData.length === 1 ? 'record' : 'records'} found
                </div>
            )}
        </div>
    );
}