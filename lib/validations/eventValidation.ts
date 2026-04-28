import { z } from "zod";

export const eventSchema = z.object({
    title: z
        .string()
        .min(3, "Le titre doit faire au moins 3 caractères")
        .max(100),
    slug: z.string().min(1, "Le slug est requis"),
    description: z.string().min(10, "La description est trop courte"),
    shortDescription: z
        .string()
        .max(150, "La description courte ne doit pas dépasser 150 caractères"),
    // Validation de la date : doit être aujourd'hui ou plus tard
    date: z.string().refine(
        (val) => {
            const selectedDate = new Date(val);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            return selectedDate >= today;
        },
        { message: "La date ne peut pas être dans le passé" }
    ),
    startTime: z.string().min(1, "L'heure de début est requise"),
    endTime: z.string().optional(),
    location: z.string().default("Fresh Coffee, Béthune"),
    urlImage: z.string().url("L'image est obligatoire"),
    price: z.coerce.number().min(0, "Le prix ne peut pas être négatif"),
    capacity: z.preprocess(
        (val) => (val === "" ? undefined : val),
        z.coerce.number().min(1).optional()
    ),
    category: z.enum(["workshop", "music", "tasting", "community"]),
    isFull: z.boolean().default(false),
    status: z
        .enum(["draft", "published", "cancelled", "completed"])
        .default("draft"),
});

export interface EventState extends z.infer<typeof eventSchema> {}
