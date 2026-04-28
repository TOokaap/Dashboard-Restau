"use client";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NutOff } from "lucide-react";
import React, { useState } from "react";

import { toast } from "sonner";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { IconPlus, IconTrash } from "@tabler/icons-react";

import AllergeneDeleteButton from "./AllergeneDeleteButton";
import {
    addAllergene,
    createAllergene,
    removeAllergene,
} from "@/actions/allergene";
import { menuItem } from "@/models/menu.schema";
import { AllergeneList } from "@/models/allergene.schema";

const allergenes = [
    { id: "gluten", label: "Gluten" },
    { type: "separator" },
    { id: "arachides", label: "Arachides" },
    { id: "nutFruit", label: "Fruits à coques" },
    { id: "sesame", label: "Sésame" },
    { type: "separator" },
    { id: "crustace", label: "Crustacés" },
    { id: "fish", label: "Poisson" },
    { id: "egg", label: "Oeufs" },
    { id: "mollusque", label: "Mollusques" },
    { id: "chicken", label: "Volaille" },
    { type: "separator" },
    { id: "soja", label: "Soja" },
    { id: "celeri", label: "Céleri" },
    { id: "mustard", label: "Moutarde" },
];

const allergenesGroups = [
    {
        label: "Céréales & Graines",
        category: "cereale",
        items: [
            { id: "gluten", label: "Gluten" },
            { id: "sesame", label: "Sésame" },
        ],
    },
    {
        label: "Fruits à coques",
        category: "nutFruit",
        items: [
            { id: "arachides", label: "Arachides" },
            { id: "nutFruit", label: "Fruits à coques" },
        ],
    },
    {
        label: "D'origine animale",
        category: "originAnimal",
        items: [
            { id: "crustace", label: "Crustacés" },
            { id: "fish", label: "Poisson" },
            { id: "mollusque", label: "Mollusques" },
            { id: "egg", label: "Oeufs" },
            { id: "chicken", label: "Volaille" },
        ],
    },
    {
        label: "Divers",
        category: "divers",
        items: [
            { id: "soja", label: "Soja" },
            { id: "celeri", label: "Céleri" },
            { id: "mustard", label: "Moutarde" },
        ],
    },
];

export function AllergenesDropdown({
    item,
    allergenesList,
}: {
    item: menuItem;
    allergenesList: AllergeneList[];
}) {
    const [selected, setSelected] = useState<Record<string, boolean>>(() => {
        const initial: Record<string, boolean> = {};
        const allItems = allergenesList.flatMap((g) => g.items);

        item.allergenes?.forEach((value) => {
            // On cherche si la valeur en base est un Label ou déjà un ID
            const found = allItems.find(
                (i) => i.label === value || i.id === value
            );
            if (found) {
                initial[found.id] = true; // On stocke l'ID comme clé
            }
        });
        return initial;
    });

    const handleToggle = async (id: string, isChecked: boolean) => {
        //On récupère le label
        const allergeneLabel =
            allergenesList
                .flatMap((group) => group.items)
                .find((i) => i.id === id)?.label || id;

        // Mise à jour visuelle immédiate (Optimistic UI)
        setSelected((prev) => ({ ...prev, [id]: isChecked }));

        try {
            if (isChecked) {
                // On ajoute
                const res = await addAllergene(item._id, allergeneLabel);
                if (!res?.success) throw new Error();
                toast.success(`Allergène ${allergeneLabel} ajouté`);
            } else {
                // On retire
                const res = await removeAllergene(item._id, allergeneLabel);
                if (!res?.success) throw new Error();
                toast.info(`Allergène ${allergeneLabel} retiré`);
            }
        } catch (error) {
            // En cas d'erreur, on remet l'état précédent
            setSelected((prev) => ({ ...prev, [id]: !isChecked }));
            toast.error("Erreur lors de la mise à jour");
        }
    };

    //CRÉATION
    const [newAllergeneName, setNewAllergeneName] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleCreate = async (category: string) => {
        if (!newAllergeneName.trim()) return;
        setIsLoading(true);

        const res = await createAllergene(item._id, newAllergeneName, category);

        if (res.success) {
            toast.success(`${newAllergeneName} créé et ajouté !`);
            setNewAllergeneName("");
        } else {
            toast.error("Erreur lors de la création");
        }
        setIsLoading(false);
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    className="flex w-full items-center justify-start gap-2 text-sm"
                    onClick={(e) => e.stopPropagation()}
                >
                    <NutOff size={16} className="" />
                    <span>Allergènes</span>
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                className="w-56 max-h-[600px] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
                side="left"
            >
                <DropdownMenuLabel className="pl-3.5">
                    Allergènes
                </DropdownMenuLabel>

                {allergenesList.map((group, groupIndex) => (
                    <React.Fragment key={group.label}>
                        {/* Ajoute un séparateur entre les groupes, sauf avant le premier */}
                        {groupIndex > 0 && <DropdownMenuSeparator />}

                        <DropdownMenuGroup>
                            <div className="flex items-center justify-between px-2 py-1.5">
                                <DropdownMenuLabel className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest px-2 py-1.5">
                                    {group.label}
                                </DropdownMenuLabel>

                                {/* AJOUT */}
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8"
                                        >
                                            <IconPlus size={12} />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent
                                        sideOffset={180}
                                        side="left"
                                    >
                                        <form
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                handleCreate(
                                                    group.category || "divers"
                                                );
                                            }}
                                        >
                                            <p className="text-xs mb-2">
                                                Ajouter un élément dans{" "}
                                                <b>{group.label}</b>
                                            </p>
                                            <Input
                                                placeholder="Nom de l'allergène"
                                                value={newAllergeneName}
                                                onChange={(e) =>
                                                    setNewAllergeneName(
                                                        e.target.value
                                                    )
                                                }
                                            />
                                            <Button
                                                size="sm"
                                                className="w-full mt-2"
                                                onClick={() =>
                                                    handleCreate(
                                                        group.category ||
                                                            "divers"
                                                    )
                                                }
                                            >
                                                {isLoading
                                                    ? "Ajout..."
                                                    : "Ajouter"}
                                            </Button>
                                        </form>
                                    </PopoverContent>
                                </Popover>
                            </div>

                            {group.items.map((item) => (
                                <div
                                    key={item.id}
                                    className="relative flex items-center justify-between group"
                                >
                                    <DropdownMenuCheckboxItem
                                        className="flex-1 pr-10"
                                        key={item.id}
                                        checked={!!selected[item.id]}
                                        onCheckedChange={(checked) =>
                                            handleToggle(item.id, checked)
                                        }
                                        onSelect={(e) => e.preventDefault()}
                                    >
                                        {item.label}
                                    </DropdownMenuCheckboxItem>

                                    {/* Bouton de suppression  */}
                                    <div className="group-hover:opacity-100 opacity-0 transition-opacity pr-2">
                                        <AllergeneDeleteButton
                                            allergeneId={item.id}
                                            allergeneLabel={item.label}
                                        />
                                    </div>
                                </div>
                            ))}
                        </DropdownMenuGroup>
                    </React.Fragment>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
