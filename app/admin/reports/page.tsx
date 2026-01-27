"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";

export default function ReportsPage() {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/responses")
            .then((res) => res.json())
            .then((json) => {
                setData(json);
                setLoading(false);
            });
    }, []);

    const columns = [
        {
            key: "formId",
            header: "Form",
            render: (item: any) => <span className="text-xs font-mono">{item.formId}</span>,
        },
        {
            key: "region",
            header: "Region",
            render: (item: any) => (
                <Badge variant="outline" className="bg-slate-50 uppercase text-[10px]">
                    {item.region || "Global"}
                </Badge>
            ),
        },
        {
            key: "fieldLabel",
            header: "Question",
            render: (item: any) => (
                <div className="max-w-[200px] truncate" title={item.fieldLabel}>
                    {item.fieldLabel}
                </div>
            ),
        },
        {
            key: "value",
            header: "Value",
            render: (item: any) => {
                if (item.fieldType === "grid") {
                    return (
                        <div className="flex flex-col">
                            <span className="text-[10px] text-slate-500">
                                Col: {item.columnLabel} (Row {item.rowIndex + 1})
                            </span>
                            <span className="font-medium">
                                {item.numericValue ?? item.textValue ?? item.dateValue}
                            </span>
                        </div>
                    );
                }
                return (
                    <span className="font-medium text-blue-700">
                        {item.numericValue ?? item.textValue ?? (item.dateValue ? new Date(item.dateValue).toLocaleDateString() : "-")}
                    </span>
                );
            },
        },
        {
            key: "fieldType",
            header: "Type",
            render: (item: any) => (
                <Badge variant="secondary" className="text-[10px] uppercase">
                    {item.fieldType}
                </Badge>
            ),
        },
        {
            key: "approvedAt",
            header: "Approved At",
            render: (item: any) => (
                <span className="text-xs text-slate-500">
                    {new Date(item.approvedAt).toLocaleString()}
                </span>
            ),
        },
    ];

    return (
        <div className="p-8 space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Relational Reports</h1>
                <p className="text-slate-500">
                    This table displays the flattened, relational data ready for BI tools like Superset.
                </p>
            </div>

            {loading ? (
                <div className="flex justify-center p-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            ) : (
                <DataTable
                    data={data}
                    columns={columns}
                    searchKeys={["region", "fieldLabel", "textValue", "formId"]}
                    itemsPerPage={20}
                />
            )}
        </div>
    );
}
