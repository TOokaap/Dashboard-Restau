import z from "zod";

export const menuSchema = z.object({
    name: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
    description: z.string().optional(),
    category: z.string().min(1, "Veuillez sélectionner une catégorie"),
    price: z.coerce.number().optional(),
    isAvailable: z.boolean().default(true),
    urlPhoto: z.string().optional().or(z.literal("")),
});

export type menuState = {
    errors?: {
        name?: string[];
        description?: string[];
        category?: string[];
        price?: string[];
        isAvailable?: string[];
        urlPhoto?: string[];
    };
    message?: string | null;
    success?: boolean;
    inputs?: {
        name?: string;
        description?: string;
        category?: string;
        price?: string;
        isAvailable?: string;
        urlPhoto?: string;
    };
};
