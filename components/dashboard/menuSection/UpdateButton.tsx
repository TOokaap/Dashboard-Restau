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
import { IconCoffee, IconEdit, IconPhoto } from "@tabler/icons-react";
import { updateMenuItem } from "@/actions/menu";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { uploadToSupabase } from "@/lib/supabase";
import { deleteFromSupabase } from "@/lib/supabaseAdmin";
import { menuItem } from "@/models/menu.schema";
import { CategoryItem } from "@/models/category.schema";

export function UpdateButtonMenu({
    item,
    categories,
}: {
    item: menuItem;
    categories: CategoryItem[];
}) {
    const formRef = useRef<HTMLFormElement>(null);
    const [open, setOpen] = useState(false);
    const [selectedCategoryId, setSelectedCategoryId] = useState(
        item.category._id.toString()
    );

    // États image — repris d'AddDrink
    const [dragActive, setDragActive] = useState(false);
    const [previewImage, setPreviewImage] = useState<string | null>(
        item.urlPhoto || null
    );
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [objectUrl, setObjectUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<any>({});

    // Reset à l'ouverture du dialog
    useEffect(() => {
        if (open) {
            setPreviewImage(item.urlPhoto || null);
            setImageFile(null);
            setSelectedCategoryId(item.category._id.toString());
            setErrors({});
        }
    }, [open]);

    // Handlers image — identiques à AddDrink
    const processFile = (file: File | null) => {
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            toast.error("Veuillez sélectionner une image.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image trop lourde (max 5Mo).");
            return;
        }
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        const url = URL.createObjectURL(file);
        setPreviewImage(url);
        setObjectUrl(url);
        setImageFile(file);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) processFile(file);
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover")
            setDragActive(true);
        else if (e.type === "dragleave") setDragActive(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        const file = e.dataTransfer?.files?.[0];
        if (file) processFile(file);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        try {
            const formData = new FormData(e.currentTarget);

            let finalImageUrl = item.urlPhoto || "";
            const oldImage = item.urlPhoto;
            if (imageFile) {
                finalImageUrl = await uploadToSupabase(imageFile, "menu");
            }
            formData.set("urlPhoto", finalImageUrl);

            const result = await updateMenuItem(
                item._id,
                { message: null, success: false, errors: {}, inputs: {} },
                formData
            );

            if (result.success) {
                if (imageFile && oldImage !== finalImageUrl) {
                    const result = await deleteFromSupabase(oldImage, "menu");
                }
                toast.success("Élément modifié !", {
                    icon: <IconCoffee size={18} />,
                });

                setOpen(false);
            } else {
                setErrors(result.errors || {});
                toast.error(result.message || "Veuillez corriger les erreurs.");
            }
        } catch {
            toast.error("Une erreur est survenue.");
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (
            e.key === "Enter" &&
            e.target instanceof HTMLElement &&
            e.target.tagName !== "TEXTAREA"
        ) {
            if (e.target.tagName === "BUTTON") return;
            e.preventDefault();
            formRef.current?.requestSubmit();
        }
        e.stopPropagation();
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <DropdownMenuItem
                    className="flex w-full items-center gap-2 cursor-pointer"
                    onSelect={(e) => {
                        e.preventDefault();
                        setOpen(true);
                    }}
                >
                    <IconEdit size={16} />
                    <span>Modifier</span>
                </DropdownMenuItem>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <form
                    onSubmit={handleSubmit}
                    ref={formRef}
                    onKeyDown={handleKeyDown}
                >
                    <DialogHeader>
                        <DialogTitle>Modifier l'élément</DialogTitle>
                        <DialogDescription>
                            Modifiez les détails de votre élément.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 py-4">
                        {/* ZONE PHOTO */}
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

                        {/* Nom */}
                        <div className="grid gap-2">
                            <Label htmlFor="name">Nom de l'élément</Label>
                            <Input
                                id="name"
                                name="name"
                                placeholder="ex: Caramel Macchiato"
                                defaultValue={item.title}
                            />
                            {errors?.name && (
                                <p className="text-sm text-destructive">
                                    {errors.name[0]}
                                </p>
                            )}
                        </div>

                        {/* Description */}
                        <div className="grid gap-2">
                            <Label htmlFor="description">
                                Description de l'élément
                            </Label>
                            <Textarea
                                id="description"
                                name="description"
                                placeholder="ex: Café avec son nuage de lait de coco"
                                className="max-h-[200px]"
                                defaultValue={item.description}
                                onKeyDown={(e) =>
                                    e.key === "Enter" && e.stopPropagation()
                                }
                            />
                            {errors?.description && (
                                <p className="text-sm text-destructive">
                                    {errors.description[0]}
                                </p>
                            )}
                        </div>

                        {/* Catégorie */}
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
                                defaultValue={item.price}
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
                                    Définir l'article disponible. (en stock)
                                </p>
                            </div>
                            <Switch
                                name="isAvailable"
                                id="isAvailable"
                                defaultChecked={item.isAvailable ?? true}
                            />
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
                                : "Modifier l'élément"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
