import { z } from "zod";

export const reservationFormSchema = z.object({
    firstName: z.string().min(1, "Le prénom est requis").max(100).trim(),
    lastName: z.string().min(1, "Le nom est requis").max(100).trim(),
    email: z.string().email("Email invalide").toLowerCase().trim(),
    phone: z.string().min(1, "Le téléphone est requis").max(30).trim(),
    date: z.string().datetime({ message: "Date invalide" }),
    time: z
        .string()
        .regex(/^\d{2}:\d{2}$/, "Format d'heure invalide (HH:MM)"),
    guests: z.number().int().min(1, "Au moins 1 personne requise"),
    message: z.string().max(500).optional(),
    tableIds: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, "ID de table invalide")).optional(),
});

export type ReservationFormInput = z.infer<typeof reservationFormSchema>;
