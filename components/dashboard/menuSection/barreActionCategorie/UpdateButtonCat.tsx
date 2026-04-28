"use client";

import React, { startTransition, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { IconSettings } from "@tabler/icons-react";

import { toast } from "sonner";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Loader2, Replace } from "lucide-react";
import { updateCategory } from "@/actions/category";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { CategoryItem } from "@/models/category.schema";

interface UpdateButtonCatProps {
    cat: CategoryItem;
    allCategories: CategoryItem[]; // Pour la liste des parents possibles
}

export default function UpdateButtonCat({
    cat,
    allCategories,
}: UpdateButtonCatProps) {
    const [open, setOpen] = useState(false);
    const [isPending, setIsPending] = useState(false);

    // On filtre pour ne pas proposer la catégorie elle-même comme son propre parent
    const potentialParents = allCategories.filter(
        (c) => c._id.toString() !== cat._id.toString() && !c.parent
    );

    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { replace } = useRouter();

    const handleSubmit = async (formData: FormData) => {
        setIsPending(true);

        try {
            const res = await updateCategory(cat._id.toString(), formData);

            if (res.success && res.slug) {
                // 1. On ferme d'abord le dialog pour éviter le conflit visuel
                setOpen(false);
                toast.success("Mise à jour réussie");

                // 2. On enveloppe la redirection dans startTransition
                startTransition(() => {
                    const params = new URLSearchParams(searchParams);

                    if (params.has("sub")) {
                        params.set("sub", res.slug as string);
                    } else {
                        params.set("menu", res.slug as string);
                    }

                    replace(`${pathname}?${params.toString()}`);
                });
            } else {
                toast.error(res.message);
            }
        } catch (error) {
            toast.error("Erreur");
        } finally {
            setIsPending(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 text-xs gap-2">
                    <IconSettings size={14} /> Modifier
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <form action={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Modifier la catégorie</DialogTitle>
                        <DialogDescription>
                            Modifiez les détails de "{cat.name}". Les
                            changements seront visibles immédiatement.
                        </DialogDescription>
                    </DialogHeader>

                    <input
                        type="hidden"
                        name="isFormula"
                        value={cat.isFormula.toString()}
                    />

                    <FieldGroup className="py-4 gap-6">
                        {/* Champ Nom */}
                        <Field>
                            <FieldLabel htmlFor="name">
                                {cat.isFormula
                                    ? "Titre de l'encart (ex: Formule Lunch)"
                                    : "Nom de la catégorie"}
                            </FieldLabel>
                            <Input
                                id="name"
                                name="name"
                                defaultValue={cat.name}
                                required
                            />
                        </Field>

                        {cat.isFormula && (
                            <div className="grid grid-cols-1 gap-4">
                                <Field>
                                    <FieldLabel htmlFor="price">
                                        Prix de la formule
                                    </FieldLabel>
                                    <div className="relative">
                                        <Input
                                            id="price"
                                            name="price"
                                            type="text"
                                            placeholder="Ex: 22.50"
                                            className="pr-8"
                                            defaultValue={cat.price}
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                                            €
                                        </span>
                                    </div>
                                </Field>
                            </div>
                        )}

                        {/* Champ Description */}
                        <Field>
                            <FieldLabel htmlFor="description">
                                {cat.isFormula
                                    ? "Contenu (ex: Horaires d'effet)"
                                    : "Description courte"}
                            </FieldLabel>
                            <Textarea
                                id="description"
                                name="description"
                                placeholder={
                                    cat.isFormula
                                        ? "Horaires, commentaires liés à l'offre"
                                        : ""
                                }
                                defaultValue={cat.description}
                                className="resize-none"
                            />
                        </Field>

                        {/* Sélecteur de Parent */}
                        <Field>
                            <FieldLabel>Catégorie Parente</FieldLabel>
                            <Select
                                name="parentId"
                                defaultValue={cat.parent?.toString() || "null"}
                                disabled={cat.isFormula}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Aucun (Racine)" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="null">
                                        Aucun (Racine)
                                    </SelectItem>
                                    {potentialParents.map((p) => (
                                        <SelectItem
                                            key={p._id.toString()}
                                            value={p._id.toString()}
                                        >
                                            {p.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        {/* Switch Actif/Inactif */}
                        <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                            <div className="space-y-0.5">
                                <Label htmlFor="isActive">
                                    Statut de la catégorie
                                </Label>
                                <p className="text-[0.8rem] text-muted-foreground">
                                    Si désactivée, elle n'apparaîtra pas sur le
                                    menu.
                                </p>
                            </div>
                            <Switch
                                id="isActive"
                                name="isActive"
                                defaultChecked={cat.isActive}
                            />
                        </div>
                    </FieldGroup>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                        >
                            Annuler
                        </Button>
                        <Button type="submit" disabled={isPending}>
                            {isPending && (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            Enregistrer les modifications
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
