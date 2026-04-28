"use client";

import {
    IconBuildingStore,
    IconClock,
    IconCalendarEvent,
    IconPalette,
    IconLayoutGrid,
} from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
    {
        label: "Établissement",
        icon: IconBuildingStore,
        href: "/settings",
    },
    {
        label: "Horaires",
        icon: IconClock,
        href: "/settings/horaire",
    },
    {
        label: "Réservations",
        icon: IconCalendarEvent,
        href: "/settings/reservation",
    },
    {
        label: "Plan de salle",
        icon: IconLayoutGrid,
        href: "/settings/plan-de-salle",
    },
];

export default function SettingsSidebar() {
    const pathname = usePathname();

    return (
        <nav className="w-60 shrink-0 border-r pr-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">
                Paramètres
            </p>

            {nav.map((navItem) => {
                const Icon = navItem.icon;

                return (
                    <Link
                        key={navItem.href}
                        href={navItem.href}
                        className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-md font-medium transition-colors mb-1 ${
                            (
                                navItem.href === "/admin/settings"
                                    ? pathname === navItem.href
                                    : pathname === navItem.href ||
                                      pathname.startsWith(navItem.href + "/")
                            )
                                ? "bg-muted text-foreground"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                        }`}
                    >
                        <Icon size={15} />
                        {navItem.label}
                    </Link>
                );
            })}
        </nav>
    );
}
