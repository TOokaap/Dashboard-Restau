import { z } from "zod";

export const PhotoSchema = z.object({
    title: z
        .string()
        .min(3, "Le titre doit contenir au moins 3 caractères")
        .max(100, "Le titre est trop long"),
    alt: z
        .string()
        .min(
            5,
            "La description ALT doit être un peu plus détaillée (min 5 caractères)"
        )
        .max(150, "Le ALT est trop long"),
    urlImage: z
        .string()
        .url("L'URL de l'image n'est pas valide")
        .min(1, "L'image est obligatoire"),
    status: z.enum(["draft", "published"]).default("draft"),
});

export type photoState = {
    errors?: {
        title?: string[];
        alt?: string[];

        urlImage?: string[];
    };
    message: string | null;
    success: boolean;

    inputs?: {
        title?: string;
        alt?: string;

        urlImage?: string;
    };
};
