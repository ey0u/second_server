"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";

export default function UserManagementPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [regions, setRegions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "REPRESENTATIVE", region: "" });

    useEffect(() => {
        fetchUsers();
        fetchRegions();
    }, []);

    async function fetchRegions() {
        try {
            const res = await fetch("/api/regions");
            if (res.ok) {
                const data = await res.json();
                setRegions(data);
            }
        } catch (e) {
            console.error(e);
        }
    }

    async function fetchUsers() {
        setLoading(true);
        try {
            const res = await fetch("/api/users");
            if (res.ok) setUsers(await res.json());
        } catch (e) { console.error(e) }
        setLoading(false);
    }

    async function createUser() {
        const res = await fetch("/api/users", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData)
        });
        if (res.ok) {
            setOpen(false);
            setFormData({ name: "", email: "", password: "", role: "REPRESENTATIVE", region: "" });
            fetchUsers();
            alert("User created!");
        } else {
            alert("Failed to create user");
        }
    }

    const columns = [
        {
            key: "name",
            header: "Name",
        },
        {
            key: "email",
            header: "Email",
        },
        {
            key: "role",
            header: "Role",
            render: (user: any) => (
                <span className={`px-2 py-1 rounded text-xs font-medium ${user.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                    {user.role}
                </span>
            ),
        },
        {
            key: "region",
            header: "Region",
            render: (user: any) => user.region || "-",
        },
        {
            key: "createdAt",
            header: "Created",
            render: (user: any) => new Date(user.createdAt).toLocaleDateString(),
        },
    ];

    return (
        <div className="p-8 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">User Management</h1>
                    <p className="text-gray-500">Manage system users and permissions</p>
                </div>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><Plus size={16} /> Add User</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader><DialogTitle>Add New User</DialogTitle></DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Name</Label>
                                <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>Email</Label>
                                <Input value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>Password</Label>
                                <Input type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>Role</Label>
                                <Select value={formData.role} onValueChange={v => setFormData({ ...formData, role: v })}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ADMIN">Admin</SelectItem>
                                        <SelectItem value="REPRESENTATIVE">Representative</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            {formData.role === 'REPRESENTATIVE' && (
                                <div className="space-y-2">
                                    <Label>Region</Label>
                                    <Select value={formData.region} onValueChange={v => setFormData({ ...formData, region: v })}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a region" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {regions.length === 0 ? (
                                                <SelectItem value="" disabled>No regions available</SelectItem>
                                            ) : (
                                                regions.map((region) => (
                                                    <SelectItem key={region.id} value={region.name}>
                                                        {region.name}
                                                    </SelectItem>
                                                ))
                                            )}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                        </div>
                        <DialogFooter>
                            <Button onClick={createUser}>Create User</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {loading ? (
                <div className="text-center py-8">Loading...</div>
            ) : (
                <DataTable
                    data={users}
                    columns={columns}
                    searchKeys={["name", "email", "region"]}
                    itemsPerPage={10}
                />
            )}
        </div>
    );
}
