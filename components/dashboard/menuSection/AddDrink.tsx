"use client";

import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { IconCoffee, IconPhoto, IconPlus } from "@tabler/icons-react";
import { createMenuItem } from "@/actions/menu";
import { Textarea } from "@/components/ui/textarea";
import { menuState } from "@/lib/validations/menuValidation";
import { toast } from "sonner";
import { uploadToSupabase } from "@/lib/supabase";
import { CategoryItem } from "@/models/category.schema";

export function AddMenuItemDialog({
    categories = [],
    actualCategory,
}: {
    categories: CategoryItem[];
    actualCategory?: string;
}) {
    console.log(actualCategory);
    const formRef = useRef<HTMLFormElement>(null);
    const [open, setOpen] = useState(false);

    const [selectedCategoryId, setSelectedCategoryId] = useState("");

    const [dragActive, setDragActive] = useState(false);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [objectUrl, setObjectUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (open && actualCategory && actualCategory !== "all") {
            let foundId = "";
            for (const cat of categories) {
                if (cat.slug === actualCategory) {
                    foundId = cat._id.toString();
                    break;
                }
                const child = cat.children?.find(
                    (c) => c.slug === actualCategory
                );
                if (child) {
                    foundId = child._id.toString();
                    break;
                }
            }
            setSelectedCategoryId(foundId);
        } else if (open) {
            setSelectedCategoryId("");
        }
    }, [open, actualCategory, categories]);

    const processFile = (file: File | null) => {
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            toast.error("Veuillez sélectionner une image.");
            return;
        }
        const maxSize = 5 * 1024 * 1024; // 5Mo
        if (file.size > maxSize) {
            toast.error("Image trop lourde (max 5Mo).");
            return;
        }

        if (objectUrl) {
            URL.revokeObjectURL(objectUrl);
        }

        const url = URL.createObjectURL(file);
        setPreviewImage(url);
        setObjectUrl(url);
        setImageFile(file);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) processFile(file);
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        const file = e.dataTransfer?.files?.[0];
        if (file) processFile(file);
    };

    const initialState: menuState = {
        errors: {},
        message: null,
        success: false,
        inputs: {},
    };

    // Remplace useActionState par ces states
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<any>({});

    // handleSubmit identique au pattern AddNews
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        try {
            const formData = new FormData(e.currentTarget);
            let finalImageUrl = "";

            if (imageFile) {
                finalImageUrl = await uploadToSupabase(imageFile, "menu");
            }

            formData.set("urlPhoto", finalImageUrl);

            const result = await createMenuItem(
                { message: null, success: false, errors: {}, inputs: {} },
                formData
            );

            if (result.success) {
                toast.success("Élément ajouté !", {
                    icon: <IconCoffee size={18} />,
                });
                setOpen(false);
                setPreviewImage(null);
                setImageFile(null);
                formRef.current?.reset();
            } else {
                setErrors(result.errors || {});
                toast.error(result.message || "Veuillez corriger les erreurs.");
            }
        } catch (error) {
            toast.error("Une erreur est survenue.");
        } finally {
            setLoading(false);
        }
    };

    // useEffect(() => {
    //     if (state?.success) {
    //         toast.success("Élément ajouté !", {
    //             icon: <IconCoffee size={18} />,
    //             description: "L'item est désormais visible dans votre liste.",
    //         });

    //         formRef.current?.reset();
    //     }
    // }, [state]);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button onClick={() => setOpen(true)} className="gap-2">
                    <IconPlus size={18} /> Ajouter un élément
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSubmit} ref={formRef}>
                    <DialogHeader>
                        <DialogTitle>Nouvel élément</DialogTitle>
                        <DialogDescription>
                            Remplissez les détails pour ajouter un élément à
                            votre carte.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 py-4">
                        {/* ZONE PHOTO (Mode Drag & Drop) */}
                        <div className="grid gap-2">
                            <Label>
                                Image liée à l'élément{" "}
                                <span className="text-muted-foreground">
                                    (Optionnel)
                                </span>
                            </Label>
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                                className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors h-48 overflow-hidden ${
                                    dragActive
                                        ? "border-primary bg-primary/10"
                                        : "border-muted-foreground/25 hover:bg-muted/50"
                                }`}
                            >
                                {previewImage ? (
                                    <img
                                        src={previewImage}
                                        alt="Preview"
                                        className="h-full w-full object-contain rounded-lg"
                                    />
                                ) : (
                                    <>
                                        <IconPhoto
                                            size={32}
                                            className="text-muted-foreground"
                                        />
                                        <span className="text-sm text-muted-foreground">
                                            Glissez une image ou cliquez pour
                                            parcourir
                                        </span>
                                    </>
                                )}
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    name="urlPhoto"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />
                            </div>
                            {errors?.urlPhoto && (
                                <p className="text-xs text-destructive">
                                    {errors.urlPhoto[0]}
                                </p>
                            )}
                        </div>
                        {/* Nom de la boisson */}
                        <div className="grid gap-2">
                            <Label htmlFor="name">Nom de l'élément</Label>
                            <Input
                                id="name"
                                name="name"
                                placeholder="ex: Caramel Macchiato"
                            />
                            {errors?.name && (
                                <p className="text-sm text-destructive">
                                    {errors.name[0]}
                                </p>
                            )}
                        </div>
                        {/* Description de la boisson */}
                        <div className="grid gap-2">
                            <Label htmlFor="name">
                                Description de l'élément
                            </Label>
                            <Textarea
                                id="description"
                                name="description"
                                placeholder="ex: Café avec son nuage de lait de coco"
                                className="max-h-[200px]"
                            />
                            {errors?.description && (
                                <p className="text-sm text-destructive">
                                    {errors.description[0]}
                                </p>
                            )}
                        </div>

                        {/* Type / Catégorie */}
                        <div className="grid gap-2">
                            <Label htmlFor="category">Catégorie</Label>
                            <Select
                                name="category"
                                value={selectedCategoryId}
                                onValueChange={setSelectedCategoryId}
                            >
                                <SelectTrigger id="category">
                                    <SelectValue placeholder="Choisir une catégorie" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories?.map((category) => (
                                        <React.Fragment
                                            key={category._id.toString()}
                                        >
                                            <SelectItem
                                                value={category._id.toString()}
                                            >
                                                {category.name}
                                            </SelectItem>
                                            {/* Si tes catégories ont des enfants */}
                                            {category?.children?.map(
                                                (child: any) => (
                                                    <SelectItem
                                                        key={child._id}
                                                        value={child._id}
                                                        className="pl-6 text-muted-foreground"
                                                    >
                                                        ↳ {child.name}
                                                    </SelectItem>
                                                )
                                            )}
                                        </React.Fragment>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors?.category && (
                                <p className="text-sm text-destructive">
                                    {errors.category[0]}
                                </p>
                            )}
                        </div>

                        {/* Prix */}
                        <div className="grid gap-2">
                            <Label htmlFor="price">Prix (€)</Label>
                            <Input
                                id="price"
                                name="price"
                                type="number"
                                step="0.10"
                                placeholder="0.00"
                            />
                            {errors?.price && (
                                <p className="text-sm text-destructive">
                                    {errors.price[0]}
                                </p>
                            )}
                        </div>

                        {/* Disponibilité */}
                        <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                            <div className="space-y-0.5">
                                <Label>Disponible</Label>
                                <p className="text-[0.8rem] text-muted-foreground">
                                    Afficher l'item comme "en stock".
                                </p>
                            </div>
                            <Switch
                                name="isAvailable"
                                id="isAvailable"
                                defaultChecked
                            />
                            {errors?.isAvailable && (
                                <p className="text-sm text-destructive">
                                    {errors.isAvailable[0]}
                                </p>
                            )}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="submit"
                            className="w-full"
                            disabled={loading}
                        >
                            {loading
                                ? "Enregistrement..."
                                : "Enregistrer l'élément"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
