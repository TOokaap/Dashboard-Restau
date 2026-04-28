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
import { Textarea } from "@/components/ui/textarea";
import {
    IconPlus,
    IconPhoto,
    IconChevronDown,
    IconChevronUp,
    IconPencil,
} from "@tabler/icons-react";

import { createNews, updateNews } from "@/actions/news";
import { toast } from "sonner";
import { uploadToSupabase } from "@/lib/supabase";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { deleteFromSupabase } from "@/lib/supabaseAdmin";
// Ta fonction d'upload client

export default function UpdateNews({
    open,
    setOpen,
    item,
}: {
    open: boolean;
    setOpen: (open: boolean) => void;
    item: any;
}) {
    const [slug, setSlug] = useState(item.slug);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<any>({});

    // Gestion des images (approche Profile)
    const [dragActive, setDragActive] = useState(false);
    const [previewImage, setPreviewImage] = useState<string | null>(
        item.urlImage || "/latte.jpg"
    );
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [objectUrl, setObjectUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const router = useRouter();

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
                finalImageUrl = await uploadToSupabase(imageFile, "news");
            }

            // 2. On injecte l'URL obtenue dans le FormData
            formData.set("urlImage", finalImageUrl);
            formData.set("slug", slug); // Assure la synchro du slug

            // 3. Appel de la Server Action avec l'URL string (plus de binaire lourd)
            const result = await updateNews(
                { message: null, success: false },
                formData,
                item._id
            );

            if (result?.success) {
                if (imageFile && oldImage !== finalImageUrl) {
                    const result = await deleteFromSupabase(oldImage, "news");
                }

                toast.success("Article modifié avec succès !");
                setOpen(false);
                // Reset local states
                setPreviewImage(null);
                setImageFile(null);
                setSlug("");

                router.push(`/news/${result.newSlug}`);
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

    const pathname = usePathname();
    const isOnDetail = pathname.startsWith("/admin/news/");

    console.log(item);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Créer un article</DialogTitle>
                        <DialogDescription>
                            Remplissez les informations ci-dessous pour publier
                            une nouvelle.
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
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="title">Titre</Label>
                                <Input
                                    id="title"
                                    name="title"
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

                        {/* SLUG */}
                        <input type="hidden" name="slug" value={slug}></input>

                        {/* DESCRIPTION */}
                        <div className="grid gap-2">
                            <Label htmlFor="description">Résumé court</Label>
                            <Textarea
                                id="description"
                                name="description"
                                placeholder="Une phrase d'accroche..."
                                maxLength={250}
                                defaultValue={item.description}
                            />
                            {errors.description && (
                                <p className="text-xs text-destructive">
                                    {errors.description[0]}
                                </p>
                            )}
                        </div>

                        {/* CONTENU */}
                        <div className="grid gap-2">
                            <Label htmlFor="content">Contenu complet</Label>
                            <Textarea
                                id="content"
                                name="content"
                                className="min-h-[150px] max-h-[280px]"
                                required
                                defaultValue={item.content}
                            />
                            {errors.content && (
                                <p className="text-xs text-destructive">
                                    {errors.content[0]}
                                </p>
                            )}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            type="button"
                            onClick={() => setOpen(false)}
                        >
                            Annuler
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Modification..." : "Modifier l'article"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
