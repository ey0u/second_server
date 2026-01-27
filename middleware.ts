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
            // Admins might want to see the dashboard too, but for now let's keep them separate or allow admin everywhere?
            // Let's restrict dashboard to reps for now, or maybe admin can see it too?
            // Requirement says: Admin dispatches, Rep fills. Rep has dashboard.
            if (token?.role === "ADMIN") {
                // Allow admin to access everything or redirect to admin dashboard?
                // Redirect Admin to /admin if they try to hit /dashboard/assigned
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
