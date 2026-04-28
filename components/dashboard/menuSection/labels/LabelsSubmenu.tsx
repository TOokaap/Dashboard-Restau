"use client";

import React, { useState } from "react";
import {
    DropdownMenuCheckboxItem,
    DropdownMenuLabel,
    DropdownMenuPortal,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Tag, Plus, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import {
    addLabel,
    createLabel,
    removeLabel,
    toggleLabelFilterable,
} from "@/actions/labels";
import LabelDeleteButton from "./LabelDeleteButton";
import { LabelItem } from "@/models/label.schema";
import { menuItem } from "@/models/menu.schema";

interface LabelGroup {
    category: string;
    label: string;
    items: LabelItem[];
}

export function LabelsSubmenu({
    item,
    labelsList,
}: {
    item: menuItem;
    labelsList: LabelGroup[];
}) {
    const [selected, setSelected] = useState<Record<string, boolean>>(() => {
        const initial: Record<string, boolean> = {};
        item.labels?.forEach((label) => {
            const id = label._id;

            if (id) {
                initial[id.toString()] = true;
            }
        });
        return initial;
    });

    const [newLabelName, setNewLabelName] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleToggle = async (label: LabelItem, isChecked: boolean) => {
        const labelId = label._id.toString();

        setSelected((prev) => ({ ...prev, [labelId]: isChecked }));

        try {
            if (isChecked) {
                await addLabel(item._id, labelId);
                toast.success(`Label ${label.label} ajouté`);
            } else {
                await removeLabel(item._id, labelId);
                toast.info(`Label ${label.label} retiré`);
            }
        } catch (error) {
            setSelected((prev) => ({ ...prev, [labelId]: !isChecked }));
            toast.error("Erreur lors de la mise à jour");
        }
    };

    const handleCreate = async (category: string) => {
        if (!newLabelName.trim()) return;
        setIsLoading(true);
        try {
            const res = await createLabel(item._id, newLabelName, category);
            if (res.success) {
                toast.success(`${newLabelName} créé !`);
                setNewLabelName("");
            }
        } catch (error) {
            toast.error("Erreur lors de la création");
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggleFilterable = async (label: LabelItem) => {
        try {
            const res = await toggleLabelFilterable(label._id);
            if (res.success) {
                toast.success(
                    res.isFilterable
                        ? "Le label apparaîtra dans les filtres publics"
                        : "Le label est maintenant masqué au public"
                );
                // Ici, il faudra rafraîchir la liste labelsList (via router.refresh())
            }
        } catch (error) {
            toast.error("Erreur de mise à jour");
        }
    };

    return (
        <DropdownMenuSub>
            <DropdownMenuSubTrigger className="flex items-center gap-2">
                <Tag size={16} />
                <span>Labels</span>
            </DropdownMenuSubTrigger>

            <DropdownMenuPortal>
                <DropdownMenuSubContent className="w-56 max-h-[600px] overflow-y-auto">
                    <DropdownMenuLabel className="pl-3.5">
                        Labels & Régimes
                    </DropdownMenuLabel>

                    {labelsList.map((group, groupIndex) => (
                        <React.Fragment key={group.category}>
                            {groupIndex > 0 && <DropdownMenuSeparator />}

                            <div className="flex items-center justify-between px-2 py-1.5">
                                <DropdownMenuLabel className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest px-2 py-1.5">
                                    {group.label}
                                </DropdownMenuLabel>

                                {/* Popover*/}
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                        >
                                            <Plus size={12} />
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
                                            <div className="space-y-2">
                                                <p className="text-xs font-medium">
                                                    Nouveau label ({group.label}
                                                    )
                                                </p>
                                                <Input
                                                    placeholder="Ex: Bio, Maison..."
                                                    value={newLabelName}
                                                    onChange={(e) =>
                                                        setNewLabelName(
                                                            e.target.value
                                                        )
                                                    }
                                                    className="h-8"
                                                />
                                                <Button
                                                    size="sm"
                                                    className="w-full h-8"
                                                    onClick={() =>
                                                        handleCreate(
                                                            group.category
                                                        )
                                                    }
                                                    disabled={isLoading}
                                                >
                                                    {isLoading
                                                        ? "Création..."
                                                        : "Ajouter"}
                                                </Button>
                                            </div>
                                        </form>
                                    </PopoverContent>
                                </Popover>
                            </div>

                            {group.items.map((label) => (
                                <div
                                    key={label._id}
                                    className="relative flex items-center justify-between group"
                                >
                                    <DropdownMenuCheckboxItem
                                        className="flex-1 pr-10"
                                        key={label._id}
                                        checked={
                                            !!selected[label._id.toString()]
                                        }
                                        onCheckedChange={(checked) =>
                                            handleToggle(label, checked)
                                        }
                                        onSelect={(e) => e.preventDefault()}
                                    >
                                        <span>{label.label}</span>
                                    </DropdownMenuCheckboxItem>

                                    {/* Bouton pour toggle la filtrabilité */}
                                    <div className="group-hover:opacity-100 opacity-0 transition-opacity flex items-center gap-0.5 pr-2 absolute right-0 top-0">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className={`text-destructive h-8 w-8 ${
                                                label.isFilterable
                                                    ? "text-primary"
                                                    : "text-muted-foreground/40"
                                            }`}
                                            title={
                                                label.isFilterable
                                                    ? "Affiché comme filtre public"
                                                    : "Caché des filtres publics"
                                            }
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handleToggleFilterable(label);
                                            }}
                                        >
                                            {label.isFilterable ? (
                                                <Eye size={14} />
                                            ) : (
                                                <EyeOff size={14} />
                                            )}
                                        </Button>

                                        <LabelDeleteButton
                                            labelId={label._id}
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
