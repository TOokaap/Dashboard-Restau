"use client";

import { useEffect, useRef, useState } from "react";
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
    IconPlus,
    IconPhoto,
    IconChevronDown,
    IconChevronUp,
    IconPencil,
    IconEdit,
} from "@tabler/icons-react";

import { toast } from "sonner";
import { uploadToSupabase } from "@/lib/supabase";

import { deleteFromSupabase } from "@/lib/supabaseAdmin";
import { updatePhoto } from "@/actions/gallery";
// Ta fonction d'upload client

export default function UpdatePhoto({
    open,
    setOpen,
    item,
}: {
    open: boolean;
    setOpen: (open: boolean) => void;
    item: any;
}) {
    const [status, setStatus] = useState<"published" | "draft">("draft");

    const [slug, setSlug] = useState("");
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<any>({});

    // Gestion des images (approche Profile)
    const [dragActive, setDragActive] = useState(false);
    const [previewImage, setPreviewImage] = useState<string | null>(
        item.urlImage || ""
    );
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [objectUrl, setObjectUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (open && item) {
            setSlug(item.slug || "");
            setPreviewImage(item.urlImage || "/latte.jpg");
            // On réinitialise les fichiers temporaires
            setImageFile(null);
        }
    }, [open, item]);

    // Fonction de traitement de fichier (identique à ton exemple Profile)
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

    // Transformation titre en slug
    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const title = e.target.value;
        const generatedSlug = title
            .toLowerCase()
            .trim()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^\w\s-]/g, "")
            .replace(/[\s_-]+/g, "-")
            .replace(/^-+|-+$/g, "");
        setSlug(generatedSlug);
    };

    // FONCTION SUBMIT (Adaptée de ta méthode Profile)
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        try {
            const formData = new FormData(e.currentTarget);
            let finalImageUrl = item.urlImage;
            const oldImage = item.urlImage;

            // 1. Upload vers Supabase D'ABORD (Côté Client)
            if (imageFile) {
                // On utilise ta logique d'upload
                finalImageUrl = await uploadToSupabase(imageFile, "gallery");
            }

            // 2. On injecte l'URL obtenue dans le FormData
            formData.set("urlImage", finalImageUrl);

            // 3. Appel de la Server Action avec l'URL string (plus de binaire lourd)
            const result = await updatePhoto(
                { message: null, success: false },
                formData,
                item._id
            );

            if (result?.success) {
                if (imageFile && oldImage !== finalImageUrl) {
                    const result = await deleteFromSupabase(
                        oldImage,
                        "gallery"
                    );
                    console.log(result);
                    console.log("on a supprimé");
                }

                toast.success(result.message);
                setOpen(false);
                // Reset local states
                setPreviewImage(null);
                setImageFile(null);
            } else {
                setErrors(result.errors || {});
                toast.error(result.message || "Veuillez corriger les erreurs.");
            }
        } catch (error) {
            console.error(error);
            toast.error("Une erreur est survenue lors de la publication.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Importer une nouvelle image</DialogTitle>
                        <DialogDescription>
                            Importez votre image, définissez le Titre et le alt
                            de votre image.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-6 py-4">
                        {/* ZONE PHOTO (Mode Drag & Drop) */}
                        <div className="grid gap-2">
                            <Label>Image de couverture</Label>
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
                                    name="urlImage"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />
                            </div>
                            {errors.urlImage && (
                                <p className="text-xs text-destructive">
                                    {errors.urlImage}
                                </p>
                            )}
                        </div>

                        {/* TITRE */}
                        <div className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="title">Titre</Label>
                                <Input
                                    id="title"
                                    name="title"
                                    placeholder="Découvrez notre sélection de cafés et spécialités"
                                    onChange={handleTitleChange}
                                    required
                                    defaultValue={item.title}
                                />
                                {errors.title && (
                                    <p className="text-xs text-destructive">
                                        {errors.title[0]}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* STATUS */}
                        <input
                            type="hidden"
                            name="status"
                            value={status || "brouillon"}
                        ></input>

                        {/* ALT */}
                        <div className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="alt">
                                    Alt (Description factuelle de l'image){" "}
                                </Label>
                                <Input
                                    id="alt"
                                    name="alt"
                                    placeholder="Café latte avec art en forme de cœur sur une table en bois"
                                    required
                                    defaultValue={item.alt}
                                />
                                {errors.alt && (
                                    <p className="text-xs text-destructive">
                                        {errors.alt[0]}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="submit"
                            variant="outline"
                            disabled={loading}
                            onClick={() => setStatus("draft")}
                        >
                            <IconPencil />
                            {loading
                                ? "Enregistrement..."
                                : "Enregistrer comme brouillon"}
                        </Button>

                        <Button
                            variant="outline"
                            type="button"
                            onClick={() => setOpen(false)}
                        >
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            onClick={() => setStatus("published")}
                        >
                            {loading ? "Publication..." : "Publier"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
