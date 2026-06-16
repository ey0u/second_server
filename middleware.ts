import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware(req) {
        const token = req.nextauth.token;
        const path = req.nextUrl.pathname;

        if (path.startsWith("/admin") && token?.role !== "ADMIN") {
            return NextResponse.redirect(new URL("/dashboard", req.url));
        }

        if (path.startsWith("/dashboard") && token?.role !== "REPRESENTATIVE") {
            // Allow admins to access profile page
            if (token?.role === "ADMIN" && path === "/dashboard/profile") {
                return NextResponse.next();
            }
            // For other dashboard routes, redirect admins to admin dashboard
            if (token?.role === "ADMIN") {
                return NextResponse.redirect(new URL("/admin", req.url));
            }
        }
    },
    {
        callbacks: {
            authorized: ({ token }) => !!token,
        },
    }
);

export const config = {
    matcher: ["/admin/:path*", "/dashboard/:path*"],
};
