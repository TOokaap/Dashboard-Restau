import z from "zod";

export const newsSchema = z.object({
    //Identité de l'article
    title: z
        .string()
        .min(5, "Le titre doit faire au moins 5 caractères")
        .max(100),
    slug: z.string().min(1, "Le slug est requis"), //Pour l'URL
    description: z
        .string()
        .min(10, "Le résumé doit être plus long")
        .max(250, "La description doit faire mins de 250 caractères"),
    urlImage: z.string().optional().or(z.literal("")),
    content: z.string().min(1, "Le contenu de l'article ne peut pas être vide"),

    //Métadonnées
    status: z.enum(["draft", "published", "archived"]).default("draft"),
    category: z.string().default("Actualités"),
    tags: z.array(z.string()).optional(),

    //Auteur et date
    author: z
        .object({
            name: z.string(),
        })
        .optional(),

    publishedAt: z.date().optional(), // Date de mise en ligne (peut être différente de la création)
    createdAt: z.date().default(() => new Date()),
    updatedAt: z.date().default(() => new Date()),
});

//Type typescript
export type newsState = {
    errors?: {
        title?: string[];
        slug?: string[];
        description?: string[];
        urlImage?: string[];
        content?: string[];
        status?: string[];
        category?: string[];
    };
    message: string | null;
    success: boolean;

    inputs?: {
        title?: string;
        slug?: string;
        description?: string;
        urlImage?: string;
        content?: string;
        status?: string;
        category?: string;
        authorName?: string;
        publishedAt?: string;
    };
};
