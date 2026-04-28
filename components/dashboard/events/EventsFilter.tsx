"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
    IconFileText,
    IconCircleCheck,
    IconChecklist,
    IconCircleX,
} from "@tabler/icons-react";

export default function EventsFilters() {
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { replace } = useRouter();

    // On récupère la valeur actuelle dans l'URL, sinon "all" par défaut
    const currentFilter = searchParams.get("status") || "all";

    const handleFilterChange = (value: string) => {
        const params = new URLSearchParams(searchParams);
        if (value && value !== "all") {
            params.set("status", value);
        } else {
            params.delete("status");
        }
        // Met à jour l'URL sans recharger la page
        replace(`${pathname}?${params.toString()}`);
    };

    return (
        <ToggleGroup
            type="single"
            value={currentFilter}
            onValueChange={(value) => {
                if (value) handleFilterChange(value); // Évite de déselectionner et n'avoir aucune valeur
            }}
            className="justify-start border rounded-md p-1 bg-muted/50 w-fit"
        >
            <ToggleGroupItem value="all" className="gap-2 px-3">
                Tous
            </ToggleGroupItem>
            <ToggleGroupItem
                value="published"
                className="gap-2 px-3 data-[state=on]:bg-green-100 data-[state=on]:text-green-700"
            >
                <IconCircleCheck size={16} />
                Publiés
            </ToggleGroupItem>
            <ToggleGroupItem
                value="draft"
                className="gap-2 px-3 data-[state=on]:bg-amber-100 data-[state=on]:text-amber-700"
            >
                <IconFileText size={16} />
                Brouillons
            </ToggleGroupItem>
            <ToggleGroupItem
                value="cancelled"
                className="gap-2 px-3 data-[state=on]:bg-red-100 data-[state=on]:text-red-900"
            >
                <IconCircleX size={16} />
                Annulés
            </ToggleGroupItem>
            <ToggleGroupItem
                value="completed"
                className="gap-2 px-3 data-[state=on]:bg-blue-100 data-[state=on]:text-blue-700"
            >
                <IconChecklist size={16} />
                Terminés
            </ToggleGroupItem>
        </ToggleGroup>
    );
}
