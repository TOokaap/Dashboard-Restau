import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { SiteHeader } from "@/components/dashboard/site-header";
import { getEtablissement } from "@/actions/etablissement";
import { auth } from "@/auth";
import { getActionableReservations } from "@/actions/reservation";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { IFeatures } from "@/models/etablissement.schema";

const FEATURE_ROUTES: Record<string, keyof IFeatures> = {
    "/menu": "menu",
    "/reservations": "reservations",
    "/indisponibility": "reservations",
    "/news": "news",
    "/events": "events",
    "/gallery": "gallery",
};

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [session, etablissement, { count: actionableCount }] =
        await Promise.all([
            auth(),
            getEtablissement(),
            getActionableReservations(),
        ]);

    const pathname = (await headers()).get("x-pathname") ?? "";
    const featureKey = Object.entries(FEATURE_ROUTES).find(
        ([route]) => pathname === route || pathname.startsWith(route + "/")
    )?.[1];
    if (featureKey && etablissement?.features?.[featureKey] === false) {
        redirect("/");
    }

    return (
        <SidebarProvider
            className="h-svh overflow-hidden"
            style={
                {
                    "--sidebar-width": "calc(var(--spacing) * 72)",
                    "--header-height": "calc(var(--spacing) * 12)",
                } as React.CSSProperties
            }
        >
            <AppSidebar
                variant="inset"
                unassignedCount={actionableCount}
                etablissementName={etablissement?.name}
                user={session?.user}
                enabledFeatures={etablissement?.features}
            />
            <SidebarInset className="flex flex-col overflow-hidden">
                <SiteHeader />
                <main className="flex-1 overflow-auto flex flex-col min-h-0">
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
