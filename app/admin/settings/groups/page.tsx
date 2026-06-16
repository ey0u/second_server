"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Users, ArrowLeft, Edit } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { useRouter } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";

interface User {
    id: string;
    name: string | null;
    email: string;
    region: string | null;
}

interface GroupUser {
    id: string;
    user: User;
}

interface Group {
    id: string;
    name: string;
    description: string | null;
    createdAt: string;
    updatedAt: string;
    users: GroupUser[];
}

export default function GroupsPage() {
    const router = useRouter();
    const [groups, setGroups] = useState<Group[]>([]);
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [editingGroup, setEditingGroup] = useState<Group | null>(null);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        selectedUserIds: [] as string[],
    });

    useEffect(() => {
        fetchGroups();
        fetchUsers();
    }, []);

    async function fetchGroups() {
        setLoading(true);
        try {
            const res = await fetch("/api/groups");
            if (res.ok) {
                const data = await res.json();
                setGroups(data);
            }
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    }

    async function fetchUsers() {
        try {
            const res = await fetch("/api/users");
            if (res.ok) {
                const data = await res.json();
                // Filter only representatives
                const reps = data.filter((u: any) => u.role === "REPRESENTATIVE");
                setAllUsers(reps);
            }
        } catch (e) {
            console.error(e);
        }
    }

    function openCreateDialog() {
        setEditingGroup(null);
        setFormData({ name: "", description: "", selectedUserIds: [] });
        setOpen(true);
    }

    function openEditDialog(group: Group) {
        setEditingGroup(group);
        setFormData({
            name: group.name,
            description: group.description || "",
            selectedUserIds: group.users.map(gu => gu.user.id),
        });
        setOpen(true);
    }

    async function handleSubmit() {
        if (!formData.name.trim()) {
            alert("Please enter a group name");
            return;
        }

        const url = editingGroup ? `/api/groups/${editingGroup.id}` : "/api/groups";
        const method = editingGroup ? "PUT" : "POST";

        const res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: formData.name,
                description: formData.description || null,
                userIds: formData.selectedUserIds,
            }),
        });

        if (res.ok) {
            setOpen(false);
            fetchGroups();
        } else {
            const error = await res.text();
            alert(error || "Failed to save group");
        }
    }

    async function deleteGroup(id: string) {
        if (!confirm("Are you sure you want to delete this group?")) {
            return;
        }

        const res = await fetch(`/api/groups/${id}`, {
            method: "DELETE"
        });

        if (res.ok) {
            fetchGroups();
        } else {
            const error = await res.text();
            alert(error || "Failed to delete group");
        }
    }

    function toggleUser(userId: string) {
        setFormData(prev => ({
            ...prev,
            selectedUserIds: prev.selectedUserIds.includes(userId)
                ? prev.selectedUserIds.filter(id => id !== userId)
                : [...prev.selectedUserIds, userId],
        }));
    }

    const columns = [
        {
            key: "name",
            header: "Group Name",
        },
        {
            key: "description",
            header: "Description",
            render: (group: Group) => group.description || "-",
        },
        {
            key: "users",
            header: "Members",
            render: (group: Group) => (
                <span className="text-sm text-slate-600">
                    {group.users.length} {group.users.length === 1 ? "user" : "users"}
                </span>
            ),
        },
        {
            key: "actions",
            header: "Actions",
            render: (group: Group) => (
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditDialog(group)}
                        className="gap-1.5"
                    >
                        <Edit className="h-4 w-4" />
                        Edit
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteGroup(group.id)}
                        className="gap-1.5 text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                        <Trash2 className="h-4 w-4" />
                        Delete
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-6">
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
                    <h1 className="text-2xl font-bold text-slate-900">Groups</h1>
                    <p className="text-slate-500">Create and manage user groups</p>
                </div>
            </div>

            <Card className="border-none bg-transparent shadow-none">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div>
                                {/* <CardTitle>Groups</CardTitle> */}
                                {/* <CardDescription>Create and manage user groups</CardDescription> */}
                            </div>
                        </div>
                        <Dialog open={open} onOpenChange={setOpen}>
                            <DialogTrigger asChild>
                                <Button className="gap-2" onClick={openCreateDialog}>
                                    <Plus size={16} />
                                    Create Group
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-[90vh]">
                                <DialogHeader>
                                    <DialogTitle>
                                        {editingGroup ? "Edit Group" : "Create New Group"}
                                    </DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <Label>Group Name *</Label>
                                        <Input
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="e.g. Regional Managers, Team A, etc."
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Description</Label>
                                        <Input
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            placeholder="Optional description"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Select Users</Label>
                                        <ScrollArea className="h-64 border rounded-md p-4">
                                            {allUsers.length === 0 ? (
                                                <p className="text-sm text-slate-500">No users available</p>
                                            ) : (
                                                <div className="space-y-2">
                                                    {allUsers.map((user) => (
                                                        <div
                                                            key={user.id}
                                                            className="flex items-center space-x-2 p-2 hover:bg-slate-50 rounded"
                                                        >
                                                            <Checkbox
                                                                id={user.id}
                                                                checked={formData.selectedUserIds.includes(user.id)}
                                                                onCheckedChange={() => toggleUser(user.id)}
                                                            />
                                                            <label
                                                                htmlFor={user.id}
                                                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex-1 cursor-pointer"
                                                            >
                                                                <div>
                                                                    <span className="font-medium">{user.name || user.email}</span>
                                                                    {user.region && (
                                                                        <span className="text-xs text-slate-500 ml-2">({user.region})</span>
                                                                    )}
                                                                </div>
                                                                <div className="text-xs text-slate-400">{user.email}</div>
                                                            </label>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </ScrollArea>
                                        <p className="text-xs text-slate-500">
                                            {formData.selectedUserIds.length} user(s) selected
                                        </p>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button onClick={handleSubmit}>
                                        {editingGroup ? "Update" : "Create"} Group
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-8">Loading...</div>
                    ) : groups.length === 0 ? (
                        <div className="text-center py-8 text-slate-500">
                            No groups found. Create your first group to get started.
                        </div>
                    ) : (
                        <DataTable
                            data={groups}
                            columns={columns}
                            searchKeys={["name", "description"]}
                            itemsPerPage={10}
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

