"use client";

import { Button } from "@/components/ui/button";
import {
    DropdownMenuCheckboxItem,
    DropdownMenuLabel,
    DropdownMenuPortal,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import React, { useState } from "react";

import { toast } from "sonner";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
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

export function AllergenesSubmenu({
    item,
    allergenesList,
}: {
    item: menuItem;
    allergenesList: AllergeneList[];
}) {
    const [selected, setSelected] = useState<Record<string, boolean>>(() => {
        const initial: Record<string, boolean> = {};
        // const allItems = allergenesList.flatMap((g) => g.items);

        item.allergenes?.forEach((allergene) => {
            const id = allergene._id;

            if (id) {
                initial[id.toString()] = true;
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
                const res = await addAllergene(item._id, id);
                if (!res?.success) throw new Error();
                toast.success(`Allergène ${allergeneLabel} ajouté`);
            } else {
                // On retire
                const res = await removeAllergene(item._id, id);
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
            toast.success(`${newAllergeneName} créé !`);
            setNewAllergeneName("");
        } else {
            toast.error("Erreur lors de la création");
        }
        setIsLoading(false);
    };

    return (
        <DropdownMenuSub>
            <DropdownMenuSubTrigger>
                <span>Allergènes</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
                <DropdownMenuSubContent
                    className="w-56 max-h-[600px] overflow-y-auto"
                    // onClick={(e) => e.stopPropagation()}
                >
                    <DropdownMenuLabel className="pl-3.5">
                        Allergènes
                    </DropdownMenuLabel>

                    {allergenesList.map((group, groupIndex) => (
                        <React.Fragment key={group.label}>
                            {/* Ajoute un séparateur entre les groupes, sauf avant le premier */}
                            {groupIndex > 0 && <DropdownMenuSeparator />}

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
                        </React.Fragment>
                    ))}
                </DropdownMenuSubContent>
            </DropdownMenuPortal>
        </DropdownMenuSub>
    );
}
