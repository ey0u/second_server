"use client";

import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

interface SettingsCard {
    id: string;
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    href: string;
}

export default function SettingsPage() {
    const router = useRouter();

    const settingsCards: SettingsCard[] = [
        {
            id: "region",
            title: "Regions",
            description: "Manage regions for user assignment",
            icon: MapPin,
            href: "/admin/settings/regions",
        },
        // {
        //     id: "groups",
        //     title: "Groups",
        //     description: "Create and manage user groups",
        //     icon: Users,
        //     href: "/admin/settings/groups",
        // },
        // More cards can be added here in the future
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
                <p className="text-slate-500">Manage system settings and base data</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {settingsCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <Card
                            key={card.id}
                            onClick={() => router.push(card.href)}
                            className={cn(
                                "cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-1",
                                "border border-slate-200 hover:border-blue-300"
                            )}
                        >
                            <CardContent className="p-6">
                                <div className="flex flex-col items-start gap-4">
                                    <div className="p-3 rounded-lg bg-blue-50 text-blue-600">
                                        <Icon className="h-6 w-6" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-lg mb-2 text-slate-900">
                                            {card.title}
                                        </h3>
                                        <p className="text-sm text-slate-500">
                                            {card.description}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}

