import z from "zod";

export const EtablissementSchema = z.object({
    name: z.string().min(1, "Nom requis"),
    address: z.string().min(1, "Adresse requise"),
    phone: z.string().min(1, "Téléphone requis"),
    email: z.email("Email invalide"),
    description: z.string().max(500).optional(),
    mapEmbedUrl: z
        .string()
        .refine(
            (v) =>
                v === "" || v.startsWith("https://www.google.com/maps/embed"),
            { message: "Le lien doit être une URL Google Maps embed valide." }
        )
        .optional(),
    socialLinks: z.object({
        instagram: z.string().optional(),
        facebook: z.string().optional(),
        tiktok: z.string().optional(),
        tripadvisor: z.string().optional(),
        thefork: z.string().optional(),
    }),
    features: z.object({
        menu: z.boolean(),
        events: z.boolean(),
        news: z.boolean(),
        gallery: z.boolean(),
        reservations: z.boolean(),
    }),
});
