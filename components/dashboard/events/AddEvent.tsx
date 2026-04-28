"use client";

import { useRef, useState } from "react";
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { IconPlus, IconPhoto } from "@tabler/icons-react";
import { toast } from "sonner";
import { uploadToSupabase } from "@/lib/supabase";
import { createEvent } from "@/actions/events";

export default function AddEvent() {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [slug, setSlug] = useState("");
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [objectUrl, setObjectUrl] = useState<string | null>(null);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [errors, setErrors] = useState<any>({});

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
        processFile(e.target.files?.[0] ?? null);
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
        else if (e.type === "dragleave") setDragActive(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        processFile(e.dataTransfer?.files?.[0] ?? null);
    };

    // Génération automatique du slug
    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const title = e.target.value;
        const generatedSlug = title
            .toLowerCase()
            .trim()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^\w\s-]/g, "")
            .replace(/[\s_-]+/g, "-");
        setSlug(generatedSlug);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        try {
            const formData = new FormData(e.currentTarget);
            let finalImageUrl = "";

            if (imageFile) {
                finalImageUrl = await uploadToSupabase(imageFile, "events");
            } else {
                toast.error("Une image est requise pour l'événement");
                setLoading(false);
                return;
            }

            formData.set("urlImage", finalImageUrl);
            formData.set("slug", slug);

            const result = await createEvent(formData);

            if (result.success) {
                toast.success("Événement créé !");
                setOpen(false);
                setPreviewImage(null);
                setImageFile(null);
            } else {
                setErrors(result.errors || {});
                toast.error(result.message);
            }
        } catch (error) {
            toast.error("Une erreur est survenue");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="gap-2 bg-primary">
                    <IconPlus size={18} /> Nouvel Événement
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <DialogHeader>
                        <DialogTitle>Créer un événement</DialogTitle>
                        <DialogDescription>
                            Programmez un atelier, un concert ou une
                            dégustation.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Colonne GAUCHE : Médias et Texte */}
                        <div className="space-y-4">
                            <div className="grid gap-2">
                                <Label>Affiche de l'événement</Label>
                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    onDragEnter={handleDrag}
                                    onDragLeave={handleDrag}
                                    onDragOver={handleDrag}
                                    onDrop={handleDrop}
                                    className={`border-2 border-dashed rounded-xl h-48 flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden ${
                                        dragActive
                                            ? "border-primary bg-primary/10"
                                            : "border-muted-foreground/25 hover:bg-muted/50"
                                    }`}
                                >
                                    {previewImage ? (
                                        <img
                                            src={previewImage}
                                            className="w-full h-full object-cover"
                                            alt="Preview"
                                        />
                                    ) : (
                                        <>
                                            <IconPhoto
                                                size={40}
                                                className="text-muted-foreground"
                                            />
                                            <span className="text-sm text-muted-foreground mt-2">
                                                Glissez une image ou cliquez pour parcourir
                                            </span>
                                        </>
                                    )}
                                    <input
                                        type="file"
                                        ref={fileInputRef}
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

                            <div className="grid gap-2">
                                <Label htmlFor="title">
                                    Titre de l'événement
                                </Label>
                                <Input
                                    id="title"
                                    name="title"
                                    placeholder="Concert Acoustique Jazz"
                                    onChange={handleTitleChange}
                                    required
                                />
                                {errors.title && (
                                    <p className="text-xs text-destructive">
                                        {errors.title[0]}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="shortDescription">
                                    Description courte (Card)
                                </Label>
                                <Textarea
                                    id="shortDescription"
                                    name="shortDescription"
                                    placeholder="Une soirée douce avec du jazz live..."
                                    className="h-20"
                                />
                                {errors.shortDescription && (
                                    <p className="text-xs text-destructive">
                                        {errors.shortDescription[0]}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Colonne DROITE : Dates et Infos */}
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="date">Date</Label>
                                    <Input
                                        id="date"
                                        name="date"
                                        type="date"
                                        required
                                    />
                                    {errors.date && (
                                        <p className="text-xs text-destructive">
                                            {errors.date[0]}
                                        </p>
                                    )}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="category">Catégorie</Label>
                                    <Select
                                        name="category"
                                        defaultValue="community"
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="music">
                                                Musique
                                            </SelectItem>
                                            <SelectItem value="workshop">
                                                Atelier
                                            </SelectItem>
                                            <SelectItem value="tasting">
                                                Dégustation
                                            </SelectItem>
                                            <SelectItem value="community">
                                                Communauté
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="startTime">
                                        Heure de début
                                    </Label>
                                    <Input
                                        id="startTime"
                                        name="startTime"
                                        type="time"
                                        required
                                    />
                                    {errors.startTime && (
                                        <p className="text-xs text-destructive">
                                            {errors.startTime[0]}
                                        </p>
                                    )}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="endTime">
                                        Heure de fin{" "}
                                        <span className="text-muted-foreground">
                                            (optionnel)
                                        </span>
                                    </Label>
                                    <Input
                                        id="endTime"
                                        name="endTime"
                                        type="time"
                                    />
                                    {errors.startTime && (
                                        <p className="text-xs text-destructive">
                                            {errors.endTime[0]}
                                        </p>
                                    )}
                                </div>

                                <input
                                    type="hidden"
                                    name="isFull"
                                    value="off"
                                ></input>

                                <div className="grid gap-2">
                                    <Label htmlFor="price">Prix (€)</Label>
                                    <Input
                                        id="price"
                                        name="price"
                                        type="number"
                                        defaultValue="0"
                                        step="0.5"
                                    />
                                    {errors.price && (
                                        <p className="text-xs text-destructive">
                                            {errors.price[0]}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="capacity">
                                        Capacité{" "}
                                        <span className="text-muted-foreground">
                                            (optionnel)
                                        </span>
                                    </Label>
                                    <Input
                                        id="capacity"
                                        name="capacity"
                                        type="number"
                                        min="1"
                                        placeholder="Ex: 12"
                                        step="1"
                                    />
                                    {errors.price && (
                                        <p className="text-xs text-destructive">
                                            {errors.capacity[0]}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="description">
                                    Détails complets
                                </Label>
                                <Textarea
                                    id="description"
                                    name="description"
                                    placeholder="Détails complets de l'événement..."
                                    className="h-32"
                                />
                                {errors.description && (
                                    <p className="text-xs text-destructive">
                                        {errors.description[0]}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="border-t pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                        >
                            Annuler
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading
                                ? "Création..."
                                : "Enregistrer l'événement"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
