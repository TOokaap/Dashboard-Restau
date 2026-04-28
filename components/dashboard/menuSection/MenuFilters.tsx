"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { IconPlus } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverDescription,
    PopoverHeader,
    PopoverTitle,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { createCategory, updateCategoriesOrder } from "@/actions/category";
import { toast } from "sonner";
import { CornerDownRight, Eye, EyeOff } from "lucide-react";
import { DeleteButtonCat } from "./barreActionCategorie/DeleteButtonCat";
import UpdateButtonCat from "./barreActionCategorie/UpdateButtonCat";

import {
    arrayMove,
    horizontalListSortingStrategy,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
    closestCenter,
    DndContext,
    DragEndEvent,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from "@dnd-kit/core";
import { CategoryItem } from "@/models/category.schema";

function SortableCategoryItem({
    id,
    children,
}: {
    id: string;
    children: React.ReactNode;
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        zIndex: isDragging ? 50 : "auto",
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className="touch-none"
        >
            {children}
        </div>
    );
}

export default function MenuFilters({
    categories,
}: {
    categories: CategoryItem[];
}) {
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { replace } = useRouter();

    // État pour gérer l'ouverture du formulaire et le parent sélectionné
    const [isOpen, setIsOpen] = useState(false);
    const [parentId, setParentId] = useState<string | null>(null);

    const currentFilter = searchParams.get("menu") || "all";
    const currentSubFilter = searchParams.get("sub") || "all";
    const activeCategory = categories.find((c) => c.slug === currentFilter);
    const activeSubCategory = activeCategory?.children?.find(
        (c: any) => c.slug === currentSubFilter
    );

    const targetCategory = activeSubCategory || activeCategory;

    const handleAction = async (formData: FormData) => {
        // Le parentId est soit celui défini par le bouton "sous-catégorie", soit null (racine)
        const res = await createCategory(formData);
        if (res.success) {
            toast.success(res.message);
            setIsOpen(false);
            setParentId(null);
            setIsFormula(false); // Reset
        } else {
            toast.error(res.message);
        }
    };

    const handleFilterChange = (type: "menu" | "sub", value: string) => {
        const params = new URLSearchParams(searchParams);

        if (type === "menu") {
            if (value && value !== "all") {
                params.set("menu", value);
                params.delete("sub");
            } else {
                params.delete("menu");
                params.delete("sub");
            }
        } else {
            //Sous catégorie
            if (value) params.set("sub", value);
            else params.delete("sub");
        }

        //On reset la searchBar
        params.delete("searchText");
        replace(`${pathname}?${params.toString()}`);
    };

    const [isFormula, setIsFormula] = useState(false); // Nouvel état

    const handleOpenChange = (open: boolean) => {
        setIsOpen(open);
        if (!open) {
            setParentId(null);
            setIsFormula(false);
        }
    };

    //Test drag and drop
    // 1. Ajouter cet état
    const [isMounted, setIsMounted] = useState(false);
    const [orderedCategories, setOrderedCategories] = useState(categories);

    useEffect(() => {
        setOrderedCategories(categories);
    }, [categories]);

    // 2. Basculer l'état au montage
    useEffect(() => {
        setIsMounted(true);
    }, []);

    // 2. Configuration des capteurs (Pointer pour souris/doigt avec un petit délai pour permettre le clic)
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    // 3. Gestion de la fin du drag
    async function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = orderedCategories.findIndex(
                (c) => c._id.toString() === active.id
            );
            const newIndex = orderedCategories.findIndex(
                (c) => c._id.toString() === over.id
            );

            const newOrder = arrayMove(orderedCategories, oldIndex, newIndex);

            // 1. Mise à jour visuelle immédiate (Optimistic UI)
            setOrderedCategories(newOrder);

            // 2. Sauvegarde persistante
            const res = await updateCategoriesOrder(
                newOrder.map((c) => c._id.toString())
            );

            if (res.success) {
                toast.success(res.message);
            } else {
                toast.error(res.message);
                // Optionnel : remettre l'ordre précédent en cas d'échec
                setOrderedCategories(orderedCategories);
            }
        }
    }

    //Ordre des sous catégories

    // 1. Nouvel état pour les sous-catégories triables
    const [orderedSubCategories, setOrderedSubCategories] = useState<any[]>([]);

    // 2. Synchronisation quand on change de catégorie parente
    useEffect(() => {
        if (activeCategory?.children) {
            setOrderedSubCategories(activeCategory.children);
        } else {
            setOrderedSubCategories([]);
        }
    }, [activeCategory]);

    async function handleSubDragEnd(event: DragEndEvent) {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = orderedSubCategories.findIndex(
                (c) => c._id.toString() === active.id
            );
            const newIndex = orderedSubCategories.findIndex(
                (c) => c._id.toString() === over.id
            );

            const newOrder = arrayMove(
                orderedSubCategories,
                oldIndex,
                newIndex
            );

            // Mise à jour locale
            setOrderedSubCategories(newOrder);

            // Sauvegarde en base de données
            const res = await updateCategoriesOrder(
                newOrder.map((c) => c._id.toString())
            );

            if (res.success) {
                toast.success("Ordre des sous-catégories mis à jour");
            } else {
                toast.error(res.message);
                setOrderedSubCategories(activeCategory?.children || []);
            }
        }
    }

    //On doit permettre de scroller horizontalement lorsuqe le toggle item est caché car trop long
    //Catégorie
    const scrollRef = useRef<HTMLDivElement>(null);

    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
        if (!scrollRef.current) return;
        // Trackpad Mac : swipe horizontal → deltaX dominant → on laisse le navigateur gérer
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        // Souris Windows : molette verticale → on convertit en horizontal
        e.preventDefault();
        scrollRef.current.scrollBy({ left: e.deltaY, behavior: "smooth" });
    };

    //SubCatégorie
    const scrollSubRef = useRef<HTMLDivElement>(null);

    const handleWheelSub = (e: React.WheelEvent<HTMLDivElement>) => {
        if (!scrollSubRef.current) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        e.preventDefault();
        scrollSubRef.current.scrollBy({ left: e.deltaY, behavior: "smooth" });
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                {!isMounted ? (
                    //Skeletton
                    <div className="flex items-center justify-start border rounded-md w-fit bg-background p-1 gap-1">
                        {/* Le bouton "Tous" */}
                        <div className="h-8 w-14 bg-muted animate-pulse rounded-sm" />

                        {/* Un séparateur visuel si tu en as un */}
                        <div className="w-[1px] h-4 bg-border mx-1" />

                        {/* Les catégories (on en affiche 3 ou 4 par défaut) */}
                        <div className="flex gap-1">
                            <div className="h-8 w-20 bg-muted animate-pulse rounded-sm" />
                            <div className="h-8 w-24 bg-muted animate-pulse rounded-sm" />
                            <div className="h-8 w-16 bg-muted animate-pulse rounded-sm" />
                        </div>
                    </div>
                ) : (
                    <div onWheel={handleWheel} className="relative max-w-4xl">
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <ToggleGroup
                                ref={scrollRef}
                                type="single"
                                variant="outline"
                                value={currentFilter}
                                className="justify-start relative border rounded-md w-fit max-w-4xl overflow-x-scroll no-scrollbar  bg-background p-1"
                            >
                                <ToggleGroupItem
                                    value="all"
                                    onClick={() =>
                                        handleFilterChange("menu", "all")
                                    }
                                    className="font-semibold"
                                >
                                    Tous
                                </ToggleGroupItem>

                                <SortableContext
                                    items={orderedCategories.map((c) =>
                                        c._id.toString()
                                    )}
                                    strategy={horizontalListSortingStrategy}
                                >
                                    <div className="flex gap-1">
                                        {orderedCategories.map((parent) => (
                                            <SortableCategoryItem
                                                key={parent._id.toString()}
                                                id={parent._id.toString()}
                                            >
                                                <ToggleGroupItem
                                                    value={parent.slug}
                                                    className="font-semibold"
                                                    onClick={() =>
                                                        handleFilterChange(
                                                            "menu",
                                                            parent.slug
                                                        )
                                                    }
                                                >
                                                    {parent.name}
                                                </ToggleGroupItem>
                                            </SortableCategoryItem>
                                        ))}
                                    </div>
                                </SortableContext>
                            </ToggleGroup>
                        </DndContext>
                    </div>
                )}
                {/* Formulaire d'ajout unique (Racine ou Sous-catégorie) */}
                <Popover open={isOpen} onOpenChange={handleOpenChange}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-9 w-9"
                        >
                            <IconPlus size={16} />
                        </Button>
                    </PopoverTrigger>

                    <PopoverContent side="right" className="w-80">
                        <form action={handleAction}>
                            <PopoverHeader className="mb-4">
                                <PopoverTitle>
                                    {isFormula
                                        ? "Nouvel encart / Formule"
                                        : parentId
                                        ? "Sous-catégorie"
                                        : "Catégorie"}
                                </PopoverTitle>
                                <PopoverDescription>
                                    {isFormula
                                        ? "Créez un bloc spécial (ex: Menu Midi) avec un prix fixe."
                                        : "Organisez vos plats de manière classique."}
                                </PopoverDescription>
                            </PopoverHeader>

                            {/* Champs cachés pour le serveur */}
                            <input
                                type="hidden"
                                name="parentId"
                                value={parentId || "null"}
                            />
                            <input
                                type="hidden"
                                name="isFormula"
                                value={isFormula.toString()}
                            />

                            <FieldGroup className="gap-6">
                                {/* LE SWITCH */}
                                <div className="flex items-center justify-between space-x-2 p-3 rounded-lg border bg-primary/5 border-primary/20">
                                    <div className="space-y-0.5">
                                        <Label
                                            htmlFor="formula-mode"
                                            className="text-sm font-semibold text-primary"
                                        >
                                            Mode Formule / Encart
                                        </Label>
                                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                                            Affichage spécial avec prix
                                        </p>
                                    </div>
                                    <Switch
                                        id="formula-mode"
                                        checked={isFormula}
                                        onCheckedChange={setIsFormula}
                                    />
                                </div>

                                <Field>
                                    <FieldLabel htmlFor="name">
                                        {isFormula
                                            ? "Titre de l'encart (ex: Formule Lunch)"
                                            : "Nom de la catégorie"}
                                    </FieldLabel>
                                    <Input
                                        id="name"
                                        name="name"
                                        required={!isFormula}
                                        placeholder={
                                            isFormula
                                                ? "Optionnel"
                                                : "Ex: Entrées"
                                        }
                                    />
                                </Field>

                                {/* Champ PRIX : N'apparaît que si le switch est activé */}
                                {isFormula && (
                                    <div className="grid grid-cols-1 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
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
                                                />
                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                                                    €
                                                </span>
                                            </div>
                                        </Field>
                                    </div>
                                )}

                                <Field>
                                    <FieldLabel htmlFor="description">
                                        {isFormula
                                            ? "Contenu (ex: Entrée + Plat + Dessert)"
                                            : "Description courte"}
                                    </FieldLabel>
                                    <Textarea
                                        id="description"
                                        name="description"
                                        placeholder={
                                            isFormula
                                                ? "Optionnel - Détaillez l'offre ici"
                                                : ""
                                        }
                                        className="resize-none"
                                    />
                                </Field>

                                <Button
                                    type="submit"
                                    className="w-full shadow-lg shadow-primary/10"
                                >
                                    {isFormula
                                        ? "Enregistrer la formule"
                                        : "Créer la catégorie"}
                                </Button>
                            </FieldGroup>
                        </form>
                    </PopoverContent>
                </Popover>
            </div>

            {/* Ligne des sous catégories */}

            {activeCategory && orderedSubCategories.length > 0 && (
                <div
                    onWheel={handleWheelSub}
                    className="flex relative items-start gap-2 ml-15 animate-in slide-in-from-left-5 duration-300"
                >
                    <div className="mt-2 text-muted-foreground/50">
                        <CornerDownRight size={16} />
                    </div>

                    {/* On ne rend le DndContext que si on est sur le client (isMounted) */}
                    {isMounted && (
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleSubDragEnd} // Nouvelle fonction
                        >
                            <SortableContext
                                items={orderedSubCategories.map((c) =>
                                    c._id.toString()
                                )}
                                strategy={horizontalListSortingStrategy}
                            >
                                <ToggleGroup
                                    ref={scrollSubRef}
                                    type="single"
                                    variant="outline"
                                    value={currentSubFilter}
                                    className="flex justify-start gap-1 max-w-3xl scroll-smooth overflow-x-scroll no-scrollbar"
                                >
                                    {orderedSubCategories.map((category) => (
                                        <SortableCategoryItem
                                            key={category._id.toString()}
                                            id={category._id.toString()}
                                        >
                                            <ToggleGroupItem
                                                value={category.slug}
                                                onClick={() =>
                                                    handleFilterChange(
                                                        "sub",
                                                        category.slug
                                                    )
                                                }
                                                className="h-8 bg-muted/30 hover:bg-muted"
                                            >
                                                {category.name}
                                            </ToggleGroupItem>
                                        </SortableCategoryItem>
                                    ))}
                                </ToggleGroup>
                            </SortableContext>
                        </DndContext>
                    )}
                    <div className="absolute right-0 top-0 bottom-0] w-14 bg-gradient-to-l from-background via-background/80 to-transparent pointer-events-none z-10 rounded-r-md" />
                </div>
            )}

            {/* Barre d'options contextuelle */}
            {currentFilter !== "all" && targetCategory && (
                <div className="flex items-center gap-4 px-3 py-2 bg-muted/40 border rounded-lg w-fit animate-in fade-in slide-in-from-top-1">
                    <span className="text-xs font-medium text-muted-foreground">
                        Gestion de{" "}
                        <b className="text-foreground">{targetCategory.name}</b>{" "}
                        {activeSubCategory && (
                            <span className="ml-1 text-[10px] uppercase opacity-70">
                                (Sous-catégorie)
                            </span>
                        )}
                        :
                    </span>

                    {!activeSubCategory && (
                        <>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 text-xs gap-2"
                                onClick={() => {
                                    setParentId(targetCategory._id.toString());
                                    setIsOpen(true); // On ouvre le même Popover mais avec un ParentID
                                }}
                            >
                                <IconPlus size={14} /> Sous-catégorie
                            </Button>

                            <div className="w-px h-4 bg-border" />
                        </>
                    )}

                    <UpdateButtonCat
                        cat={targetCategory}
                        allCategories={categories}
                    />

                    <div className="w-px h-4 bg-border" />

                    <div className="text-xs font-medium flex items-center gap-2 text-muted-foreground">
                        {targetCategory.isActive === true ? (
                            <>
                                <Eye
                                    size={16}
                                    className={`
                                        ${
                                            targetCategory.isActive === true &&
                                            "text-primary"
                                        }
                                    `}
                                />
                                Visible sur le site
                            </>
                        ) : (
                            <>
                                <EyeOff size={16} />
                                Cachée sur le site
                            </>
                        )}
                    </div>

                    <div className="w-px h-4 bg-border" />

                    <DeleteButtonCat
                        cat={targetCategory}
                        isSub={!!activeSubCategory}
                    />
                </div>
            )}
        </div>
    );
}
