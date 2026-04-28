"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    IconCoffee,
    IconPhoto,
    IconNews,
    IconPalette,
    IconRocket,
} from "@tabler/icons-react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

const chapters = [
    {
        label: "Démarrage rapide",
        icon: IconRocket,
        href: "/help",
    },
    {
        label: "La Carte",
        icon: IconCoffee,
        href: "/help/carte",
        items: [
            { label: "Ajouter un article", href: "/help/carte/ajouter" },
            { label: "Catégories", href: "/help/carte/categories" },
            {
                label: "Suggestion du moment",
                href: "/help/carte/suggestion",
            },
            {
                label: "Allergènes & labels",
                href: "/help/carte/allergenes",
            },
        ],
    },
    {
        label: "Galerie",
        icon: IconPhoto,
        href: "/help/galerie",
        items: [
            {
                label: "Ajouter des photos",
                href: "/help/galerie/ajouter",
            },
            { label: "Publier / masquer", href: "/help/galerie/publier" },
        ],
    },
    {
        label: "Actualités",
        icon: IconNews,
        href: "/help/actualites",
        items: [
            { label: "Créer un article", href: "/help/actualites/creer" },
            {
                label: "Éditeur de texte",
                href: "/help/actualites/editeur",
            },
        ],
    },
    {
        label: "Apparence",
        icon: IconPalette,
        href: "/help/apparence",
        items: [
            { label: "Thème & couleurs", href: "/help/apparence/theme" },
            { label: "Sections", href: "/help/apparence/sections" },
            { label: "Versions", href: "/help/apparence/versions" },
        ],
    },
];

export default function HelpSidebar() {
    const pathname = usePathname();

    // Chapitre actif = celui dont le href est un préfixe du pathname
    const activeChapter = chapters.find(
        (c) => c.href !== "/help" && pathname.startsWith(c.href)
    )?.href;

    return (
        <nav className="w-60 shrink-0 border-r pr-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">
                Aide
            </p>

            {/* Démarrage rapide — pas de sous-items */}
            <Link
                href="/help"
                className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-md font-medium transition-colors mb-1 ${
                    pathname === "/help"
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
            >
                <IconRocket size={15} />
                Démarrage rapide
            </Link>

            {/* Chapitres avec sous-items */}
            <Accordion
                type="multiple"
                defaultValue={activeChapter ? [activeChapter] : []}
                className="space-y-0.5"
            >
                {chapters
                    .filter((c) => c.items)
                    .map((chapter) => {
                        const Icon = chapter.icon;
                        return (
                            <AccordionItem
                                key={chapter.href}
                                value={chapter.href}
                                className="border-none"
                            >
                                <AccordionTrigger
                                    className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-md font-medium transition-colors hover:no-underline hover:bg-muted/50 ${
                                        pathname.startsWith(chapter.href)
                                            ? "text-foreground"
                                            : "text-muted-foreground"
                                    }`}
                                >
                                    <span className="flex items-center gap-2">
                                        <Icon size={15} />
                                        {chapter.label}
                                    </span>
                                </AccordionTrigger>

                                <AccordionContent className="pb-1">
                                    <ul className="ml-4 border-l pl-3 space-y-0.5">
                                        {chapter.items!.map((item) => (
                                            <li key={item.href}>
                                                <Link
                                                    href={item.href}
                                                    className={`block py-1 text-sm transition-colors ${
                                                        pathname === item.href
                                                            ? "text-foreground font-medium"
                                                            : "text-muted-foreground hover:text-foreground"
                                                    }`}
                                                >
                                                    {item.label}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </AccordionContent>
                            </AccordionItem>
                        );
                    })}
            </Accordion>
        </nav>
    );
}
