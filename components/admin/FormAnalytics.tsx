"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    AreaChart,
    Area
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface FormAnalyticsProps {
    responses: any[];
    fields: any[];
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8", "#82ca9d", "#ffc658", "#d88484"];

// ─── Helper: get display value from a response ─────────────────────────────
function getDisplayValue(r: any): string {
    if (r.numericValue !== null && r.numericValue !== undefined) return String(r.numericValue);
    if (r.textValue) return r.textValue;
    if (r.dateValue) return new Date(r.dateValue).toLocaleDateString();
    return "—";
}

// ─── Sub-component: Excel-like table for any flat list of responses ─────────
function ResponseTable({ data, showSum }: { data: any[]; showSum?: boolean }) {
    const numericVals = data
        .map(r => r.numericValue)
        .filter((v): v is number => v !== null && v !== undefined && !isNaN(v));
    const sum = numericVals.reduce((a, b) => a + b, 0);
    const avg = numericVals.length > 0 ? sum / numericVals.length : 0;

    return (
        <div className="border rounded-lg overflow-hidden">
            <div className="overflow-x-auto max-h-[320px] overflow-y-auto">
                <Table>
                    <TableHeader className="sticky top-0 z-10">
                        <TableRow className="bg-slate-100">
                            <TableHead className="w-8 font-semibold text-xs px-2">#</TableHead>
                            <TableHead className="font-semibold text-xs min-w-[90px] px-2">Representative</TableHead>
                            <TableHead className="font-semibold text-xs min-w-[70px] px-2">Region</TableHead>
                            <TableHead className="font-semibold text-xs min-w-[80px] px-2">Value</TableHead>
                            <TableHead className="font-semibold text-xs min-w-[80px] px-2">Date</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data.map((r, i) => (
                            <TableRow key={i} className={i % 2 === 0 ? "bg-white" : "bg-slate-50/50"}>
                                <TableCell className="text-slate-400 text-[10px] px-2 py-1.5">{i + 1}</TableCell>
                                <TableCell className="px-2 py-1.5">
                                    <span className="font-medium text-xs">{r.submission?.submittedBy?.name || "Unknown"}</span>
                                </TableCell>
                                <TableCell className="px-2 py-1.5">
                                    <Badge variant="outline" className="text-[9px] uppercase px-1 py-0">{r.region || "N/A"}</Badge>
                                </TableCell>
                                <TableCell className="font-mono text-xs font-medium px-2 py-1.5">{getDisplayValue(r)}</TableCell>
                                <TableCell className="text-[10px] text-slate-500 px-2 py-1.5">
                                    {new Date(r.submittedAt).toLocaleDateString()}
                                </TableCell>
                            </TableRow>
                        ))}
                        {/* Summary row for numeric data */}
                        {showSum && numericVals.length > 0 && (
                            <>
                                <TableRow className="bg-blue-50 border-t-2 border-blue-200 font-bold">
                                    <TableCell className="px-2"></TableCell>
                                    <TableCell className="text-blue-800 text-xs px-2" colSpan={2}>Sum</TableCell>
                                    <TableCell className="font-mono text-xs text-blue-800 px-2">{sum.toLocaleString()}</TableCell>
                                    <TableCell className="px-2"></TableCell>
                                </TableRow>
                                <TableRow className="bg-green-50 font-bold">
                                    <TableCell className="px-2"></TableCell>
                                    <TableCell className="text-green-800 text-xs px-2" colSpan={2}>Average</TableCell>
                                    <TableCell className="font-mono text-xs text-green-800 px-2">{avg.toFixed(2)}</TableCell>
                                    <TableCell className="px-2"></TableCell>
                                </TableRow>
                                <TableRow className="bg-orange-50 font-bold">
                                    <TableCell className="px-2"></TableCell>
                                    <TableCell className="text-orange-800 text-xs px-2" colSpan={2}>Min / Max</TableCell>
                                    <TableCell className="font-mono text-xs text-orange-800 px-2">
                                        {Math.min(...numericVals)} / {Math.max(...numericVals)}
                                    </TableCell>
                                    <TableCell className="px-2"></TableCell>
                                </TableRow>
                            </>
                        )}
                    </TableBody>
                </Table>
            </div>
            <div className="bg-slate-50 border-t px-2 py-1.5 text-[10px] text-slate-500 flex justify-between">
                <span>{data.length} response{data.length !== 1 ? "s" : ""}</span>
                {showSum && numericVals.length > 0 && (
                    <span>Sum: <strong>{sum.toLocaleString()}</strong> · Avg: <strong>{avg.toFixed(2)}</strong></span>
                )}
            </div>
        </div>
    );
}

// ─── Sub-component: Grid Table (Excel-like for grid fields, all columns) ────
function GridResponseTable({ data, columns }: { data: any[]; columns: { id: string; label: string; type: string }[] }) {
    // Group by submissionId + rowIndex to build rows
    const rows: { user: string; region: string; rowIndex: number; submittedAt: string; cells: Record<string, string> }[] = [];

    // Gather unique (submissionId, rowIndex) combos
    const rowMap = new Map<string, typeof rows[0]>();
    data.forEach(r => {
        const key = `${r.submissionId}-${r.rowIndex ?? 0}`;
        if (!rowMap.has(key)) {
            rowMap.set(key, {
                user: r.submission?.submittedBy?.name || "Unknown",
                region: r.region || "N/A",
                rowIndex: r.rowIndex ?? 0,
                submittedAt: r.submittedAt,
                cells: {},
            });
        }
        rowMap.get(key)!.cells[r.columnId] = getDisplayValue(r);
    });

    const tableRows = Array.from(rowMap.values()).sort((a, b) => a.user.localeCompare(b.user) || a.rowIndex - b.rowIndex);

    // Compute column sums for numeric columns
    const colSums: Record<string, { sum: number; count: number }> = {};
    columns.forEach(col => {
        if (col.type === "number") colSums[col.id] = { sum: 0, count: 0 };
    });
    data.forEach(r => {
        if (r.numericValue !== null && r.numericValue !== undefined && colSums[r.columnId]) {
            colSums[r.columnId].sum += r.numericValue;
            colSums[r.columnId].count++;
        }
    });

    return (
        <div className="border rounded-lg overflow-hidden">
            <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
                <Table>
                    <TableHeader className="sticky top-0 z-10">
                        <TableRow className="bg-slate-100">
                            <TableHead className="w-10 font-semibold">#</TableHead>
                            <TableHead className="font-semibold min-w-[120px]">Representative</TableHead>
                            <TableHead className="font-semibold min-w-[80px]">Region</TableHead>
                            <TableHead className="font-semibold w-12">Row</TableHead>
                            {columns.map(col => (
                                <TableHead key={col.id} className="font-semibold min-w-[120px]">
                                    {col.label}
                                    <span className="text-[10px] text-slate-400 ml-1">({col.type})</span>
                                </TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {tableRows.map((row, i) => (
                            <TableRow key={i} className={i % 2 === 0 ? "bg-white" : "bg-slate-50/50"}>
                                <TableCell className="text-slate-500 text-xs">{i + 1}</TableCell>
                                <TableCell className="font-medium text-sm">{row.user}</TableCell>
                                <TableCell><Badge variant="outline" className="text-[10px] uppercase">{row.region}</Badge></TableCell>
                                <TableCell className="text-xs text-slate-500">{row.rowIndex + 1}</TableCell>
                                {columns.map(col => (
                                    <TableCell key={col.id} className="font-mono text-sm">
                                        {row.cells[col.id] || "—"}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                        {/* Sum row */}
                        {Object.keys(colSums).length > 0 && (
                            <>
                                <TableRow className="bg-blue-50 border-t-2 border-blue-200 font-bold">
                                    <TableCell></TableCell>
                                    <TableCell className="text-blue-800 text-sm" colSpan={3}>Total (Sum)</TableCell>
                                    {columns.map(col => (
                                        <TableCell key={col.id} className="font-mono text-blue-800">
                                            {colSums[col.id] ? colSums[col.id].sum.toLocaleString() : ""}
                                        </TableCell>
                                    ))}
                                </TableRow>
                                <TableRow className="bg-green-50 font-bold">
                                    <TableCell></TableCell>
                                    <TableCell className="text-green-800 text-sm" colSpan={3}>Average</TableCell>
                                    {columns.map(col => (
                                        <TableCell key={col.id} className="font-mono text-green-800">
                                            {colSums[col.id] && colSums[col.id].count > 0
                                                ? (colSums[col.id].sum / colSums[col.id].count).toFixed(2)
                                                : ""}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </>
                        )}
                    </TableBody>
                </Table>
            </div>
            <div className="bg-slate-50 border-t px-3 py-2 text-xs text-slate-500">
                {tableRows.length} row{tableRows.length !== 1 ? "s" : ""} across {new Set(tableRows.map(r => r.user)).size} user{new Set(tableRows.map(r => r.user)).size !== 1 ? "s" : ""}
            </div>
        </div>
    );
}

// ─── Main Component ─────────────────────────────────────────────────────────
export function FormAnalytics({ responses, fields }: FormAnalyticsProps) {

    const approvedData = useMemo(() => responses.filter(r => r.approvedAt), [responses]);
    const totalSubmissions = new Set(approvedData.map(r => r.submissionId)).size;

    const regionStats = useMemo(() => {
        const m = new Map<string, number>();
        approvedData.forEach(r => m.set(r.region || "Unknown", (m.get(r.region || "Unknown") || 0) + 1));
        return Array.from(m.entries()).map(([name, value]) => ({ name, value }));
    }, [approvedData]);

    const submissionTimeline = useMemo(() => {
        const m = new Map<string, number>();
        approvedData.forEach(r => {
            const d = new Date(r.submittedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            m.set(d, (m.get(d) || 0) + 1);
        });
        return Array.from(m.entries()).map(([name, value]) => ({ name, value }))
            .sort((a, b) => new Date(a.name).getTime() - new Date(b.name).getTime());
    }, [approvedData]);

    if (totalSubmissions === 0) {
        return (
            <div className="text-center py-12 text-gray-500">
                <p>No approved submissions available for analytics yet.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Overview Stats */}
            <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
                {[
                    { label: "Total Submissions", value: totalSubmissions, sub: "Approved reports", color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-100" },
                    { label: "Total Responses", value: approvedData.length, sub: "Data points", color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-100" },
                    { label: "Regions", value: regionStats.length, sub: "Active regions", color: "text-violet-600", bg: "bg-violet-50", border: "border-violet-100" },
                    { label: "Fields Analyzed", value: fields.length, sub: "Form questions", color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-100" },
                ].map((stat) => (
                    <Card key={stat.label} className={`shadow-sm ${stat.bg} ${stat.border} border`}>
                        <CardContent className="p-3">
                            <p className="text-[11px] font-medium text-muted-foreground">{stat.label}</p>
                            <div className={`text-2xl font-bold ${stat.color} mt-0.5`}>{stat.value}</div>
                            <p className="text-[10px] text-muted-foreground mt-0.5">{stat.sub}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Regional Distribution + Submission Timeline — side by side */}
            <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
                {regionStats.length > 0 && (
                    <Card className="shadow-sm">
                        <CardHeader className="py-3 px-4">
                            <CardTitle className="text-sm font-semibold">Regional Distribution</CardTitle>
                            <CardDescription className="text-xs">Submissions by region</CardDescription>
                        </CardHeader>
                        <CardContent className="px-3 pb-3 pt-0">
                            <ResponsiveContainer width="100%" height={220}>
                                <BarChart data={regionStats}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                                    <YAxis tick={{ fontSize: 11 }} />
                                    <Tooltip />
                                    <Bar dataKey="value" fill="#0088FE" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                )}

                {submissionTimeline.length > 0 && (
                    <Card className="shadow-sm">
                        <CardHeader className="py-3 px-4">
                            <CardTitle className="text-sm font-semibold">Submission Timeline</CardTitle>
                            <CardDescription className="text-xs">Approved submissions over time</CardDescription>
                        </CardHeader>
                        <CardContent className="px-3 pb-3 pt-0">
                            <ResponsiveContainer width="100%" height={220}>
                                <AreaChart data={submissionTimeline}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                                    <YAxis tick={{ fontSize: 11 }} />
                                    <Tooltip />
                                    <Area type="monotone" dataKey="value" stroke="#00C49F" fill="#00C49F" fillOpacity={0.6} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* ──── Per-Field Analytics with Table / Chart Toggle ──── */}
            <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
                {fields.map((field, fieldIndex) => {
                    const fieldResponses = approvedData.filter(r => r.fieldId === field.id);
                    if (fieldResponses.length === 0) return null;

                    const isGrid = field.type === "grid";
                    const typeColor = field.type === "number" ? "bg-blue-500"
                        : field.type === "select" || field.type === "radio" ? "bg-emerald-500"
                        : field.type === "grid" ? "bg-violet-500"
                        : "bg-slate-400";

                    return (
                        <Card
                            key={field.id}
                            className={`overflow-hidden shadow-sm hover:shadow-md transition-shadow ${isGrid ? "lg:col-span-2" : ""}`}
                        >
                            <CardHeader className="py-2.5 px-4 border-b bg-gradient-to-r from-slate-50 to-white">
                                <div className="flex items-center gap-2.5">
                                    <div className={`w-1.5 h-8 rounded-full ${typeColor} shrink-0`} />
                                    <div className="flex-1 min-w-0">
                                        <CardTitle className="text-sm font-semibold truncate leading-tight">{field.label}</CardTitle>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4">{field.type}</Badge>
                                            <span className="text-[10px] text-muted-foreground">{fieldResponses.length} responses</span>
                                        </div>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-3 px-3 pb-3">
                                {isGrid
                                    ? <GridFieldAnalytics field={field} fieldResponses={fieldResponses} />
                                    : <SimpleFieldAnalytics field={field} fieldResponses={fieldResponses} />}
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}

// ─── Simple Field (text / number / date / select) with Table ↔ Chart toggle ─
function SimpleFieldAnalytics({ field, fieldResponses }: { field: any; fieldResponses: any[] }) {
    const isNumeric = field.type === "number";
    const isSelect = field.type === "select" || field.type === "radio";

    // Build chart data
    const chartData = useMemo(() => {
        if (isNumeric) {
            // Per-user bar: user → total value
            const perUser = new Map<string, { total: number; region: string; count: number }>();
            fieldResponses.forEach(r => {
                if (r.numericValue === null) return;
                const name = r.submission?.submittedBy?.name || "Unknown";
                if (!perUser.has(name)) perUser.set(name, { total: 0, region: r.region || "N/A", count: 0 });
                const u = perUser.get(name)!;
                u.total += r.numericValue;
                u.count++;
            });
            return Array.from(perUser.entries())
                .map(([name, d]) => ({ name, value: d.total, region: d.region, count: d.count }))
                .sort((a, b) => b.value - a.value);
        }
        // Select or text: frequency count
        const freq: Record<string, number> = {};
        fieldResponses.forEach(r => {
            const val = r.textValue || getDisplayValue(r) || "Unknown";
            freq[val] = (freq[val] || 0) + 1;
        });
        return Object.entries(freq)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);
    }, [fieldResponses, isNumeric]);

    // Summary stats for numeric
    const numericVals = fieldResponses.map(r => r.numericValue).filter((v): v is number => v !== null && !isNaN(v));
    const sum = numericVals.reduce((a, b) => a + b, 0);
    const avg = numericVals.length > 0 ? sum / numericVals.length : 0;

    return (
        <div className="space-y-3">
            {/* Summary stats for numeric fields */}
            {isNumeric && numericVals.length > 0 && (
                <div className="grid grid-cols-3 lg:grid-cols-5 gap-2">
                    <div className="p-2 bg-blue-50 rounded-md text-center border border-blue-100">
                        <div className="text-[10px] text-blue-600 uppercase">Sum</div>
                        <div className="text-sm font-bold text-blue-700">{sum.toLocaleString()}</div>
                    </div>
                    <div className="p-2 bg-green-50 rounded-md text-center border border-green-100">
                        <div className="text-[10px] text-green-600 uppercase">Avg</div>
                        <div className="text-sm font-bold text-green-700">{avg.toFixed(2)}</div>
                    </div>
                    <div className="p-2 bg-purple-50 rounded-md text-center border border-purple-100">
                        <div className="text-[10px] text-purple-600 uppercase">Median</div>
                        <div className="text-sm font-bold text-purple-700">
                            {[...numericVals].sort((a, b) => a - b)[Math.floor(numericVals.length / 2)].toFixed(2)}
                        </div>
                    </div>
                    <div className="p-2 bg-orange-50 rounded-md text-center border border-orange-100">
                        <div className="text-[10px] text-orange-600 uppercase">Min</div>
                        <div className="text-sm font-bold text-orange-700">{Math.min(...numericVals)}</div>
                    </div>
                    <div className="p-2 bg-red-50 rounded-md text-center border border-red-100">
                        <div className="text-[10px] text-red-600 uppercase">Max</div>
                        <div className="text-sm font-bold text-red-700">{Math.max(...numericVals)}</div>
                    </div>
                </div>
            )}

            {/* Toggle: Table ↔ Bar ↔ Pie */}
            <Tabs defaultValue="table" className="w-full">
                <TabsList className="h-8">
                    <TabsTrigger value="table" className="text-xs px-2.5 py-1">📊 Table</TabsTrigger>
                    <TabsTrigger value="bar" className="text-xs px-2.5 py-1">📶 Bar</TabsTrigger>
                    <TabsTrigger value="pie" className="text-xs px-2.5 py-1">🥧 Pie</TabsTrigger>
                </TabsList>

                {/* Table View */}
                <TabsContent value="table" className="mt-2">
                    <ResponseTable data={fieldResponses} showSum={isNumeric} />
                </TabsContent>

                {/* Bar Chart View */}
                <TabsContent value="bar" className="mt-2">
                    <ResponsiveContainer width="100%" height={Math.min(280, Math.max(200, chartData.length * 32))}>
                        <BarChart data={chartData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" tick={{ fontSize: 11 }} />
                            <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 11 }} />
                            <Tooltip
                                formatter={(value: any) => [
                                    isNumeric ? Number(value).toLocaleString() : value,
                                    isNumeric ? "Total" : "Count"
                                ]}
                            />
                            <Bar dataKey="value" name={isNumeric ? "Total" : "Count"}>
                                {chartData.map((_, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                    {isNumeric && (
                        <div className="mt-1 text-center text-xs text-slate-500">
                            Grand Total: <strong className="text-blue-700">{sum.toLocaleString()}</strong>
                        </div>
                    )}
                </TabsContent>

                {/* Pie Chart View */}
                <TabsContent value="pie" className="mt-2">
                    <div className="h-[260px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }: any) =>
                                        `${name} ${((percent || 0) * 100).toFixed(0)}%`
                                    }
                                    outerRadius={85}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {chartData.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value: any) => [
                                        isNumeric ? Number(value).toLocaleString() : value,
                                        isNumeric ? "Total" : "Count"
                                    ]}
                                />
                                <Legend wrapperStyle={{ fontSize: 11 }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    {isNumeric && (
                        <div className="mt-1 text-center text-xs text-slate-500">
                            Grand Total: <strong className="text-blue-700">{sum.toLocaleString()}</strong>
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}

// ─── Grid Field with Table ↔ Chart toggle per column ────────────────────────
function GridFieldAnalytics({ field, fieldResponses }: { field: any; fieldResponses: any[] }) {
    const gridColumns: { id: string; label: string; type: string }[] = field.columns || [];

    // Group responses by column
    const columnGroups = useMemo(() => {
        const m = new Map<string, any[]>();
        fieldResponses.forEach(r => {
            const colId = r.columnId || "unknown";
            if (!m.has(colId)) m.set(colId, []);
            m.get(colId)!.push(r);
        });
        return m;
    }, [fieldResponses]);

    // Compute grand totals per numeric column
    const colTotals = useMemo(() => {
        const totals: Record<string, { sum: number; count: number; avg: number }> = {};
        gridColumns.forEach(col => {
            if (col.type !== "number") return;
            const colData = columnGroups.get(col.id) || [];
            const vals = colData.map(r => r.numericValue).filter((v): v is number => v !== null && !isNaN(v));
            const sum = vals.reduce((a, b) => a + b, 0);
            totals[col.id] = { sum, count: vals.length, avg: vals.length > 0 ? sum / vals.length : 0 };
        });
        return totals;
    }, [gridColumns, columnGroups]);

    // Build per-user aggregated chart data for bar/pie
    const buildUserChartData = (colId: string) => {
        const colData = columnGroups.get(colId) || [];
        const perUser = new Map<string, { total: number; region: string }>();
        colData.forEach(r => {
            if (r.numericValue === null) return;
            const name = r.submission?.submittedBy?.name || "Unknown";
            if (!perUser.has(name)) perUser.set(name, { total: 0, region: r.region || "N/A" });
            perUser.get(name)!.total += r.numericValue;
        });
        return Array.from(perUser.entries())
            .map(([name, d]) => ({ name, value: d.total, region: d.region }))
            .sort((a, b) => b.value - a.value);
    };

    // Build frequency data for text columns
    const buildTextFreqData = (colId: string) => {
        const colData = columnGroups.get(colId) || [];
        const freq: Record<string, number> = {};
        colData.forEach(r => {
            if (!r.textValue) return;
            freq[r.textValue] = (freq[r.textValue] || 0) + 1;
        });
        return Object.entries(freq).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
    };

    return (
        <div className="space-y-4">
            {/* Grand total stats row for numeric columns */}
            {Object.keys(colTotals).length > 0 && (
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {gridColumns.filter(c => colTotals[c.id]).map(col => (
                        <div key={col.id} className="p-3 bg-slate-50 rounded-lg border">
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-medium text-sm">{col.label}</span>
                                <Badge variant="outline" className="text-[10px]">number</Badge>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                                <div className="bg-white rounded p-2 text-center border">
                                    <div className="text-[10px] text-slate-500 uppercase">Sum</div>
                                    <div className="font-bold text-blue-700">{colTotals[col.id].sum.toLocaleString()}</div>
                                </div>
                                <div className="bg-white rounded p-2 text-center border">
                                    <div className="text-[10px] text-slate-500 uppercase">Avg</div>
                                    <div className="font-bold text-green-700">{colTotals[col.id].avg.toFixed(2)}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Main tabs: All Data table + per-column chart views */}
            <Tabs defaultValue="table" className="w-full">
                <TabsList className="flex-wrap h-auto gap-1">
                    <TabsTrigger value="table">📊 All Data (Table)</TabsTrigger>
                    {gridColumns.map(col => (
                        <TabsTrigger key={col.id} value={col.id}>
                            {col.type === "number" ? "📶" : "📝"} {col.label}
                        </TabsTrigger>
                    ))}
                </TabsList>

                {/* Full grid table view */}
                <TabsContent value="table">
                    <GridResponseTable data={fieldResponses} columns={gridColumns} />
                </TabsContent>

                {/* Per-column: Table ↔ Bar ↔ Pie */}
                {gridColumns.map(col => {
                    const colData = columnGroups.get(col.id) || [];
                    const isNumeric = col.type === "number";
                    const chartData = isNumeric ? buildUserChartData(col.id) : buildTextFreqData(col.id);
                    const total = colTotals[col.id]?.sum ?? 0;

                    return (
                        <TabsContent key={col.id} value={col.id}>
                            {/* Column stats */}
                            {isNumeric && colTotals[col.id] && (
                                <div className="grid grid-cols-4 gap-3 mb-4">
                                    <div className="p-3 bg-blue-50 rounded-lg text-center border border-blue-100">
                                        <div className="text-xs text-blue-600">Sum</div>
                                        <div className="text-lg font-bold text-blue-700">{colTotals[col.id].sum.toLocaleString()}</div>
                                    </div>
                                    <div className="p-3 bg-green-50 rounded-lg text-center border border-green-100">
                                        <div className="text-xs text-green-600">Average</div>
                                        <div className="text-lg font-bold text-green-700">{colTotals[col.id].avg.toFixed(2)}</div>
                                    </div>
                                    <div className="p-3 bg-orange-50 rounded-lg text-center border border-orange-100">
                                        <div className="text-xs text-orange-600">Min</div>
                                        <div className="text-lg font-bold text-orange-700">
                                            {Math.min(...colData.map(r => r.numericValue).filter((v): v is number => v !== null && !isNaN(v)))}
                                        </div>
                                    </div>
                                    <div className="p-3 bg-red-50 rounded-lg text-center border border-red-100">
                                        <div className="text-xs text-red-600">Max</div>
                                        <div className="text-lg font-bold text-red-700">
                                            {Math.max(...colData.map(r => r.numericValue).filter((v): v is number => v !== null && !isNaN(v)))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <Tabs defaultValue="col-table" className="w-full">
                                <TabsList>
                                    <TabsTrigger value="col-table">📊 Table</TabsTrigger>
                                    <TabsTrigger value="col-bar">📶 Bar Chart</TabsTrigger>
                                    <TabsTrigger value="col-pie">🥧 Pie Chart</TabsTrigger>
                                </TabsList>

                                <TabsContent value="col-table">
                                    <ResponseTable data={colData} showSum={isNumeric} />
                                </TabsContent>

                                <TabsContent value="col-bar">
                                    <ResponsiveContainer width="100%" height={Math.max(300, chartData.length * 38)}>
                                        <BarChart data={chartData} layout="vertical">
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis type="number" />
                                            <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 12 }} />
                                            <Tooltip formatter={(value: any) => [
                                                isNumeric ? Number(value).toLocaleString() : value,
                                                isNumeric ? "Total" : "Count"
                                            ]} />
                                            <Bar dataKey="value" name={isNumeric ? "Total" : "Count"}>
                                                {chartData.map((_, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                    {isNumeric && (
                                        <div className="mt-2 text-center text-sm text-slate-500">
                                            Grand Total: <strong className="text-blue-700">{total.toLocaleString()}</strong>
                                        </div>
                                    )}
                                </TabsContent>

                                <TabsContent value="col-pie">
                                    <div className="h-[350px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={chartData}
                                                    cx="50%"
                                                    cy="50%"
                                                    labelLine={false}
                                                    label={({ name, percent }: any) =>
                                                        `${name} ${((percent || 0) * 100).toFixed(0)}%`
                                                    }
                                                    outerRadius={120}
                                                    fill="#8884d8"
                                                    dataKey="value"
                                                >
                                                    {chartData.map((_, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip formatter={(value: any) => [
                                                    isNumeric ? Number(value).toLocaleString() : value,
                                                    isNumeric ? "Total" : "Count"
                                                ]} />
                                                <Legend />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                    {isNumeric && (
                                        <div className="mt-2 text-center text-sm text-slate-500">
                                            Grand Total: <strong className="text-blue-700">{total.toLocaleString()}</strong>
                                        </div>
                                    )}
                                </TabsContent>
                            </Tabs>
                        </TabsContent>
                    );
                })}
            </Tabs>
        </div>
    );
}
