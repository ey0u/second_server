"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Lock, CheckCircle2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function ProfilePage() {
    const { data: session } = useSession();
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
    const [formData, setFormData] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    async function handleChangePassword(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            const res = await fetch("/api/auth/change-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            const data = await res.json();

            if (res.ok) {
                setMessage({ type: "success", text: data.message || "Password changed successfully!" });
                setFormData({
                    oldPassword: "",
                    newPassword: "",
                    confirmPassword: ""
                });
            } else {
                setMessage({ type: "error", text: data || "Failed to change password" });
            }
        } catch (error) {
            setMessage({ type: "error", text: "An error occurred. Please try again." });
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="p-8 space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
                <p className="text-slate-500">Manage your account settings and password</p>
            </div>

            {/* User Info Card */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-50">
                            <User className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                            <CardTitle>Account Information</CardTitle>
                            <CardDescription>Your account details</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div>
                            <Label className="text-sm text-slate-500">Name</Label>
                            <p className="text-base font-medium text-slate-900 mt-1">
                                {session?.user?.name || "N/A"}
                            </p>
                        </div>
                        <div>
                            <Label className="text-sm text-slate-500">Email</Label>
                            <p className="text-base font-medium text-slate-900 mt-1">
                                {session?.user?.email || "N/A"}
                            </p>
                        </div>
                        <div>
                            <Label className="text-sm text-slate-500">Role</Label>
                            <p className="text-base font-medium text-slate-900 mt-1">
                                {session?.user?.role || "N/A"}
                            </p>
                        </div>
                        {session?.user?.region && (
                            <div>
                                <Label className="text-sm text-slate-500">Region</Label>
                                <p className="text-base font-medium text-slate-900 mt-1">
                                    {session.user.region}
                                </p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Change Password Card */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-amber-50">
                            <Lock className="h-5 w-5 text-amber-600" />
                        </div>
                        <div>
                            <CardTitle>Change Password</CardTitle>
                            <CardDescription>Update your password to keep your account secure</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleChangePassword} className="space-y-4">
                        {message && (
                            <Alert className={message.type === "success" ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"}>
                                <div className="flex items-center gap-2">
                                    {message.type === "success" ? (
                                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                    ) : (
                                        <AlertCircle className="h-4 w-4 text-red-600" />
                                    )}
                                    <AlertDescription className={message.type === "success" ? "text-emerald-800" : "text-red-800"}>
                                        {message.text}
                                    </AlertDescription>
                                </div>
                            </Alert>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="oldPassword">Current Password</Label>
                            <Input
                                id="oldPassword"
                                type="password"
                                value={formData.oldPassword}
                                onChange={(e) => setFormData({ ...formData, oldPassword: e.target.value })}
                                placeholder="Enter your current password"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="newPassword">New Password</Label>
                            <Input
                                id="newPassword"
                                type="password"
                                value={formData.newPassword}
                                onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                                placeholder="Enter your new password"
                                required
                                minLength={6}
                            />
                            <p className="text-xs text-slate-500">Password must be at least 6 characters</p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm New Password</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                placeholder="Confirm your new password"
                                required
                                minLength={6}
                            />
                        </div>

                        <Button type="submit" disabled={loading} className="w-full">
                            {loading ? "Changing Password..." : "Change Password"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

