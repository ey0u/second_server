"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
    LayoutDashboard,
    FileText,
    Users,
    LogOut,
    Menu,
    X,
    CheckSquare,
    ChevronDown,
    Settings,
    Bell,
    Search,
    User,
    Home,
    ChevronRight,
    MoreVertical
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DashboardLayoutProps {
    children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session } = useSession();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Check for mobile viewport
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 1024);
            if (window.innerWidth >= 1024) {
                setSidebarOpen(true);
            } else {
                setSidebarOpen(false);
            }
        };

        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setDropdownOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const isAdmin = session?.user?.role === "ADMIN";

    const adminLinks = [
        { href: "/admin", label: "Forms", icon: LayoutDashboard },
        { href: "/admin/reports", label: "Reports", icon: FileText },
        { href: "/admin/users", label: "Users", icon: Users },
        { href: "/admin/settings", label: "Settings", icon: Settings },
    ];

    const repLinks = [
        { href: "/dashboard/forms", label: "Available Forms", icon: LayoutDashboard },
        { href: "/dashboard/reports", label: "My Reports", icon: FileText },
        { href: "/dashboard/profile", label: "Profile", icon: User },
    ];

    const links = isAdmin ? adminLinks : repLinks;

    // Get user initials for avatar
    const getUserInitials = () => {
        if (!session?.user?.name) return "U";
        return session.user.name
            .split(" ")
            .map(n => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    };

    // Get current page title for breadcrumb
    const getPageTitle = () => {
        const segments = pathname.split("/").filter(seg => seg);
        if (segments.length === 0) return "Dashboard";

        // Map URL segments to readable titles
        const titleMap: Record<string, string> = {
            "admin": "Admin",
            "dashboard": "Dashboard",
            "users": "Users",
            "reports": "Reports",
            "settings": "Settings",
            "profile": "Profile",
        };

        const lastSegment = segments[segments.length - 1];
        return titleMap[lastSegment] || lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1);
    };

    // Check if link is active - EXACT MATCH ONLY
    // This prevents parent routes from highlighting when on child routes
    const isLinkActive = (href: string) => {
        return pathname === href;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-yellow-50/20 via-blue-50/30 to-pink-50/20">
            {/* Header - Fixed */}
            <header className="bg-white/90 backdrop-blur-sm border-b border-slate-200/80 sticky top-0 z-50 shadow-sm">
                <div className="px-4 sm:px-6 lg:px-8 max-w-[2000px] mx-auto">
                    <div className="flex items-center justify-between h-16">
                        {/* Left section - Logo and mobile menu */}
                        <div className="flex items-center gap-3">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="lg:hidden"
                                aria-label="Toggle menu"
                            >
                                {sidebarOpen ? (
                                    <X className="h-5 w-5" />
                                ) : (
                                    <Menu className="h-5 w-5" />
                                )}
                            </Button>

                            <Link href="/" className="flex items-center gap-3 group">
                                {/* <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 via-blue-500 to-pink-500 rounded-full blur-md opacity-40 group-hover:opacity-60 transition-opacity" />
                                    <div className="relative p-1 rounded-full bg-gradient-to-b from-yellow-400 via-blue-500 to-pink-500"> */}
                                        <div className="bg-white rounded-full p-1">
                                            <Image
                                                src="/pplogo.png"
                                                alt="Prosperity Party Logo"
                                                width={70}
                                                height={70}
                                                className="rounded-full"
                                                priority
                                            />
                                        </div>
                                    {/* </div>
                                </div> */}
                                <div className="hidden sm:flex flex-col">
                                    <span className="font-bold text-lg bg-gradient-to-r from-yellow-600 via-blue-600 to-pink-600 bg-clip-text text-transparent leading-tight">
                                      Ethics and Inspection Commission
                                    </span>
                                    <span className="text-xs text-slate-500 font-medium">
                                        Form Management System
                                    </span>
                                </div>
                            </Link>
                        </div>

                        {/* Center section - Breadcrumb for larger screens */}
                        <div className="hidden lg:flex items-center flex-1 justify-center">
                            <nav className="flex items-center gap-2 text-sm text-slate-600 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-200/80">
                                <Link
                                    href="/"
                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                >
                                    <Home className="h-3.5 w-3.5" />
                                    <span>Home</span>
                                </Link>
                                <ChevronRight className="h-3.5 w-3.5" />
                                    <span className="font-medium text-slate-900 px-2 py-1 bg-gradient-to-r from-yellow-50 to-blue-50 rounded-md">
                                    {getPageTitle()}
                                </span>
                            </nav>
                        </div>

                        {/* Right section - User info and actions */}
                        <div className="flex items-center gap-3" ref={dropdownRef}>
                            {/* Notifications */}
                            <Button
                                variant="ghost"
                                size="icon"
                                className="relative"
                                aria-label="Notifications"
                            >
                                <Bell className="h-5 w-5" />
                                <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full animate-pulse" />
                            </Button>

                            {/* User dropdown */}
                            <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-100/80 transition-colors rounded-lg"
                                    >
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={session?.user?.image || ""} />
                                            <AvatarFallback className="bg-gradient-to-br from-yellow-500 via-blue-600 to-pink-500 text-white">
                                                {getUserInitials()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="hidden md:block text-left">
                                            <p className="text-sm font-medium text-slate-900 leading-tight">
                                                {session?.user?.name}
                                            </p>
                                            <div className="flex items-center gap-1.5">
                                                <Badge
                                                    variant={isAdmin ? "default" : "secondary"}
                                                    className="text-xs px-1.5 py-0 h-5"
                                                >
                                                    {session?.user?.role}
                                                </Badge>
                                                <ChevronDown className="h-3 w-3 text-slate-400 transition-transform duration-200" />
                                            </div>
                                        </div>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <div className="flex items-center gap-2 p-2">
                                        <Avatar className="h-10 w-10">
                                            <AvatarImage src={session?.user?.image || ""} />
                                            <AvatarFallback className="bg-gradient-to-br text-white">
                                                {getUserInitials()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex flex-col">
                                            <p className="font-medium">{session?.user?.name}</p>
                                            <p className="text-sm text-slate-500">{session?.user?.email}</p>
                                            <Badge
                                                variant={isAdmin ? "default" : "secondary"}
                                                className="mt-1 w-fit text-xs"
                                            >
                                                {session?.user?.role}
                                            </Badge>
                                        </div>
                                    </div>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onClick={() => {
                                            setDropdownOpen(false);
                                            router.push("/dashboard/profile");
                                        }}
                                        className="cursor-pointer"
                                    >
                                        <User className="mr-2 h-4 w-4" />
                                        Profile
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onClick={async () => {
                                            setDropdownOpen(false);
                                            await signOut({ 
                                                callbackUrl: "/login",
                                                redirect: true 
                                            });
                                        }}
                                        className="text-red-600 cursor-pointer hover:text-red-700 hover:bg-red-50 focus:text-red-700 focus:bg-red-50"
                                    >
                                        <LogOut className="mr-2 h-4 w-4" />
                                        Logout
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile search bar */}
            <div className="lg:hidden border-b border-slate-200 bg-white">
                <div className="container mx-auto px-4 py-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="search"
                            placeholder="Search reports, users, or data..."
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                </div>
            </div>

            <div className="px-0 lg:px-6 py-6 max-w-[2000px] mx-auto">
                <div className="flex gap-0 lg:gap-6">
                    {/* Sidebar - Elegant glass morphism, positioned at corner */}
                    <aside
                        className={cn(
                            "fixed lg:sticky lg:top-24 lg:left-4 h-[calc(100vh-73px)] lg:h-[calc(100vh-120px)] z-40 bg-white/90 backdrop-blur-sm border-r lg:border lg:border-slate-200/80 lg:rounded-2xl shadow-xl lg:shadow-lg transition-all duration-300 ease-in-out",
                            sidebarOpen
                                ? "translate-x-0 w-64"
                                : "-translate-x-full lg:translate-x-0 lg:w-16 lg:hover:w-64 group",
                            !sidebarOpen && "lg:overflow-hidden"
                        )}
                    >
                        <div className="p-4 lg:p-3 h-full flex flex-col">
                            {/* User info in sidebar (mobile & expanded desktop) */}
                            <div className={cn(
                                "mb-4 pb-4 border-b border-slate-200/80",
                                !sidebarOpen && "lg:opacity-0 lg:group-hover:opacity-100 lg:transition-opacity lg:duration-300"
                            )}>
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-8 w-8 lg:h-10 lg:w-10">
                                        <AvatarImage src={session?.user?.image || ""} />
                                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                                            {getUserInitials()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className={cn(
                                        "flex-1 min-w-0",
                                        !sidebarOpen && "lg:hidden lg:group-hover:block"
                                    )}>
                                        <p className="font-medium text-slate-900 truncate">{session?.user?.name}</p>
                                        <Badge
                                            variant={isAdmin ? "default" : "secondary"}
                                            className="text-xs mt-1"
                                        >
                                            {session?.user?.role}
                                        </Badge>
                                    </div>
                                </div>
                            </div>

                            {/* Navigation */}
                            <nav className="space-y-1 flex-1">
                                {links.map((link) => {
                                    const Icon = link.icon;
                                    const isActive = isLinkActive(link.href);

                                    return (
                                        <Link
                                            key={link.href}
                                            href={link.href}
                                            onClick={() => isMobile && setSidebarOpen(false)}
                                        >
                                            <div
                                                className={cn(
                                                    "flex items-center gap-3 px-3 py-2.5 lg:py-2 rounded-xl transition-all duration-200 group/nav",
                                                    isActive
                                                        ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25"
                                                        : "text-slate-700 hover:bg-slate-100/80 hover:translate-x-1",
                                                    !sidebarOpen && "lg:justify-center lg:px-2"
                                                )}
                                                title={!sidebarOpen ? link.label : undefined}
                                            >
                                                <Icon
                                                    className={cn(
                                                        "h-5 w-5 transition-transform group-hover/nav:scale-110",
                                                        isActive && "text-white"
                                                    )}
                                                />
                                                <span className={cn(
                                                    "font-medium transition-all",
                                                    !sidebarOpen && "lg:hidden lg:group-hover:block lg:whitespace-nowrap"
                                                )}>
                                                    {link.label}
                                                </span>
                                                {isActive && (
                                                    <ChevronRight className={cn(
                                                        "ml-auto h-4 w-4 animate-pulse",
                                                        !sidebarOpen && "lg:hidden lg:group-hover:block"
                                                    )} />
                                                )}
                                            </div>
                                        </Link>
                                    );
                                })}
                            </nav>

                            {/* Collapse/Expand button for desktop */}
                            <button
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="hidden lg:flex items-center justify-center p-2 mt-4 text-slate-500 hover:text-slate-700 hover:bg-slate-100/80 rounded-lg transition-colors"
                                aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
                            >
                                <ChevronRight className={cn(
                                    "h-4 w-4 transition-transform duration-300",
                                    sidebarOpen && "rotate-180"
                                )} />
                            </button>
                        </div>
                    </aside>


                    <main
                        className={cn(
                            "flex-1 min-h-[calc(100vh-180px)] transition-all duration-300 px-4 sm:px-6 lg:px-0 flex flex-col",
                            sidebarOpen ? "lg:ml-4" : "lg:ml-2"
                        )}
                    >
                        {/* Mobile breadcrumb */}
                        <div className="lg:hidden mb-6">
                            <nav className="flex items-center gap-2 text-sm text-slate-600">
                                <Link
                                    href="/"
                                    className="hover:text-blue-600 transition-colors flex items-center gap-1"
                                >
                                    <Home className="h-3.5 w-3.5" />
                                    <span>Home</span>
                                </Link>
                                <ChevronRight className="h-3.5 w-3.5" />
                                <span className="font-medium text-slate-900">
                                    {getPageTitle()}
                                </span>
                            </nav>
                        </div>

                        {/* Page content */}
                        <div className="bg-slate-100/50 backdrop-blur-sm rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 lg:p-8 flex-1">
                            {children}
                        </div>

                        {/* Footer - Now at bottom */}
                        <footer className="mt-auto pt-6 lg:pt-8 text-center text-sm text-slate-500">
                            <p>
                                © {isMounted ? new Date().getFullYear() : ""} Regional Data System. All rights
                                reserved.
                            </p>
                            <p className="mt-1 text-xs">
                                v1.0.0 • Last updated: {isMounted ? new Date().toLocaleDateString() : ""}
                            </p>
                        </footer>
                    </main>
                </div>
            </div>

            {/* Mobile overlay */}
            {sidebarOpen && isMobile && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden animate-in fade-in"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Mobile bottom navigation */}
            <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-slate-200/80 z-50 py-2">
                <div className="flex justify-around">


                </div>
            </nav>
        </div>
    );
}