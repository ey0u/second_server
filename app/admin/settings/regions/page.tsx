"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, MapPin, ArrowLeft } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { useRouter } from "next/navigation";

interface Region {
    id: string;
    name: string;
    createdAt: string;
    updatedAt: string;
}

export default function RegionsPage() {
    const router = useRouter();
    const [regions, setRegions] = useState<Region[]>([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [regionName, setRegionName] = useState("");

    useEffect(() => {
        fetchRegions();
    }, []);

    async function fetchRegions() {
        setLoading(true);
        try {
            const res = await fetch("/api/regions");
            if (res.ok) {
                const data = await res.json();
                setRegions(data);
            }
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    }

    async function createRegion() {
        if (!regionName.trim()) {
            alert("Please enter a region name");
            return;
        }

        const res = await fetch("/api/regions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: regionName })
        });

        if (res.ok) {
            setOpen(false);
            setRegionName("");
            fetchRegions();
        } else {
            const error = await res.text();
            alert(error || "Failed to create region");
        }
    }

    async function deleteRegion(id: string) {
        if (!confirm("Are you sure you want to delete this region?")) {
            return;
        }

        const res = await fetch(`/api/regions/${id}`, {
            method: "DELETE"
        });

        if (res.ok) {
            fetchRegions();
        } else {
            const error = await res.text();
            alert(error || "Failed to delete region");
        }
    }

    const columns = [
        {
            key: "name",
            header: "Region Name",
        },
        {
            key: "createdAt",
            header: "Created",
            render: (region: Region) => new Date(region.createdAt).toLocaleDateString(),
        },
        {
            key: "actions",
            header: "Actions",
            render: (region: Region) => (
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteRegion(region.id)}
                    className="gap-1.5 text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                    <Trash2 className="h-4 w-4" />
                    
                </Button>
            ),
        },
    ];

    return (
        <div className="space-y-6 ">
            <div className="flex items-center gap-4">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => router.push("/admin/settings")}
                    className="hover:bg-slate-100"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Button>
               
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Regions</h1>
                    <p className="text-slate-500">Manage regions that can be assigned to users</p>
                </div>
            </div>

            <Card className="border-none bg-transparent shadow-none ">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            
                            <div>
                                {/* <CardTitle>Regions</CardTitle> */}
                                {/* <CardDescription>Manage regions that can be assigned to users</CardDescription> */}
                            </div>
                        </div>
                        <Dialog open={open} onOpenChange={setOpen}>
                            <DialogTrigger asChild>
                                <Button className="gap-2">
                                    <Plus size={16} />
                                    Add Region
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Add New Region</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <Label>Region Name</Label>
                                        <Input
                                            value={regionName}
                                            onChange={(e) => setRegionName(e.target.value)}
                                            placeholder="e.g. Region 1, Addis Ababa, etc."
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") {
                                                    createRegion();
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button onClick={createRegion}>Create Region</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-8">Loading...</div>
                    ) : regions.length === 0 ? (
                        <div className="text-center py-8 text-slate-500">
                            No regions found. Add your first region to get started.
                        </div>
                    ) : (
                        <DataTable
                            data={regions}
                            columns={columns}
                            searchKeys={["name"]}
                            itemsPerPage={10}
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

