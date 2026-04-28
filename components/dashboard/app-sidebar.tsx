"use client";

import * as React from "react";
import {
    IconCalendar,
    IconCalendarEvent,
    IconCalendarOff,
    IconCamera,
    IconChartBar,
    IconCoffee,
    IconDashboard,
    IconDatabase,
    IconFileAi,
    IconFileDescription,
    IconFileWord,
    IconFolder,
    IconHelp,
    IconInnerShadowTop,
    IconListDetails,
    IconNews,
    IconPhoto,
    IconReport,
    IconSearch,
    IconSettings,
    IconUsers,
} from "@tabler/icons-react";

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useSession } from "next-auth/react";
import { NavUser } from "./nav-user";
import { NavSecondary } from "./nav-secondary";
import { NavDocuments } from "./nav-documents";
import { NavMain } from "./nav-main";
import { user } from "@/models/user.schema";
import type { Session } from "next-auth";
import { ActionableReservationsSheet } from "./reservations/ActionnableReservationsSheet";
import { IFeatures } from "@/models/etablissement.schema";
// import { IReservationAdmin } from "@/app/actions/reservation";
// import { ActionableReservationsSheet } from "./reservations/ActionnableReservationsSheet";

const data = {
    user: {
        name: "shadcn",
        email: "m@example.com",
        avatar: "/avatars/shadcn.jpg",
    },
    navMain: [
        {
            title: "Dashboard",
            url: "/",
            icon: IconDashboard,
        },
        {
            title: "Mon site",
            url: "/mon-site",
            icon: IconListDetails,
        },
        {
            title: "La carte",
            url: "/menu",
            icon: IconCoffee,
            featureKey: "menu" as keyof IFeatures,
        },
        {
            title: "Réservations",
            url: "/reservations",
            icon: IconCalendar,
            featureKey: "reservations" as keyof IFeatures,
        },
        {
            title: "News",
            url: "/news",
            icon: IconNews,
            featureKey: "news" as keyof IFeatures,
        },
        {
            title: "Évènements",
            url: "/events",
            icon: IconCalendarEvent,
            featureKey: "events" as keyof IFeatures,
        },
        {
            title: "Galerie",
            url: "/gallery",
            icon: IconPhoto,
            featureKey: "gallery" as keyof IFeatures,
        },
        {
            title: "Indisponibilités",
            url: "/indisponibility",
            icon: IconCalendarOff,
            featureKey: "reservations" as keyof IFeatures,
        },
    ],
    navClouds: [
        {
            title: "Capture",
            icon: IconCamera,
            isActive: true,
            url: "#",
            items: [
                {
                    title: "Active Proposals",
                    url: "#",
                },
                {
                    title: "Archived",
                    url: "#",
                },
            ],
        },
        {
            title: "Proposal",
            icon: IconFileDescription,
            url: "#",
            items: [
                {
                    title: "Active Proposals",
                    url: "#",
                },
                {
                    title: "Archived",
                    url: "#",
                },
            ],
        },
        {
            title: "Prompts",
            icon: IconFileAi,
            url: "#",
            items: [
                {
                    title: "Active Proposals",
                    url: "#",
                },
                {
                    title: "Archived",
                    url: "#",
                },
            ],
        },
    ],
    navSecondary: [
        {
            title: "Paramètres",
            url: "/settings",
            icon: IconSettings,
        },
        {
            title: "Aide",
            url: "/help",
            icon: IconHelp,
        },
        {
            title: "Rechercher",
            url: "#",
            icon: IconSearch,
        },
    ],
    documents: [
        {
            name: "Data Library",
            url: "#",
            icon: IconDatabase,
        },
        {
            name: "Reports",
            url: "#",
            icon: IconReport,
        },
        {
            name: "Word Assistant",
            url: "#",
            icon: IconFileWord,
        },
    ],
};

export function AppSidebar({
    unassignedCount = 0,
    // actionableReservations = [],
    etablissementName,
    user,
    enabledFeatures,
    ...props
}: React.ComponentProps<typeof Sidebar> & {
    unassignedCount?: number;
    etablissementName?: string;
    user?: Session["user"];
    enabledFeatures?: IFeatures;
    // actionableReservations?: IReservationAdmin[];
}) {
    const [sheetOpen, setSheetOpen] = React.useState(false);

    return (
        <>
            <Sidebar collapsible="offcanvas" {...props}>
                <SidebarHeader>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                asChild
                                className="data-[slot=sidebar-menu-button]:!p-1.5"
                            >
                                <a href="/">
                                    <IconCoffee className="!size-5" />
                                    <span className="text-base font-semibold">
                                        {etablissementName ??
                                            "Mon établissement"}
                                    </span>
                                </a>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarHeader>
                <SidebarContent>
                    <NavMain
                        items={data.navMain
                            .filter(
                                (item) =>
                                    !item.featureKey ||
                                    !enabledFeatures ||
                                    enabledFeatures[item.featureKey]
                            )
                            .map((item) =>
                                item.title === "Réservations"
                                    ? {
                                          ...item,
                                          badge: unassignedCount,
                                          onBadgeClick: () =>
                                              setSheetOpen(true),
                                      }
                                    : item
                            )}
                    />
                    <NavDocuments items={data.documents} />
                    <NavSecondary
                        items={data.navSecondary}
                        className="mt-auto"
                    />
                </SidebarContent>
                <SidebarFooter>
                    <NavUser user={user} />
                </SidebarFooter>
            </Sidebar>
            <ActionableReservationsSheet
                open={sheetOpen}
                onClose={() => setSheetOpen(false)}
            />
        </>
    );
}
