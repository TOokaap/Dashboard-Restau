import { auth } from "@/auth"; // ← import direct, plus besoin de auth.config
import { NextResponse } from "next/server";

export default auth((req) => {
    const isLoggedIn = !!req.auth;
    const { pathname } = req.nextUrl;

    if (pathname.startsWith("/api/v1") || pathname.startsWith("/api/auth")) {
        return NextResponse.next();
    }

    if (pathname === "/login") {
        if (isLoggedIn) return NextResponse.redirect(new URL("/", req.url));
        return NextResponse.next();
    }

    if (!isLoggedIn) {
        return NextResponse.redirect(new URL("/login", req.url));
    }

    if (pathname.startsWith("/superadmin")) {
        const role = (req.auth?.user as any)?.role;
        if (role !== "superadmin") {
            return NextResponse.redirect(new URL("/", req.url));
        }
    }

    const requestHeaders = new Headers(req.headers);
    requestHeaders.set("x-pathname", pathname);
    return NextResponse.next({ request: { headers: requestHeaders } });
});

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
