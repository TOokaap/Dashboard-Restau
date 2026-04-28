"use server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import OpeningHours, { ITimeRange } from "@/models/openingHours.schema";
import { revalidatePath } from "next/cache";
import { revalidateSite } from "./revalidate";

export interface OpeningHoursDTO {
    dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    isClosed: boolean;
    openingRanges: ITimeRange[];
    bookableSlots: ITimeRange[];
}

const DEFAULT_HOURS: OpeningHoursDTO[] = [
    {
        dayOfWeek: 1,
        isClosed: false,
        openingRanges: [{ from: "08:00", to: "19:00" }],
        bookableSlots: [],
    },
    {
        dayOfWeek: 2,
        isClosed: false,
        openingRanges: [{ from: "08:00", to: "19:00" }],
        bookableSlots: [],
    },
    {
        dayOfWeek: 3,
        isClosed: false,
        openingRanges: [{ from: "08:00", to: "19:00" }],
        bookableSlots: [],
    },
    {
        dayOfWeek: 4,
        isClosed: false,
        openingRanges: [{ from: "08:00", to: "19:00" }],
        bookableSlots: [],
    },
    {
        dayOfWeek: 5,
        isClosed: false,
        openingRanges: [{ from: "08:00", to: "21:00" }],
        bookableSlots: [],
    },
    {
        dayOfWeek: 6,
        isClosed: false,
        openingRanges: [{ from: "08:00", to: "18:00" }],
        bookableSlots: [],
    },
    {
        dayOfWeek: 0,
        isClosed: true,
        openingRanges: [{ from: "08:00", to: "19:00" }],
        bookableSlots: [],
    },
];

// Accepte un etablissementId optionnel pour les appels depuis le site public (sans session)
export async function getOpeningHours(
    etablissementId?: string
): Promise<OpeningHoursDTO[]> {
    let etabId = etablissementId;

    if (!etabId) {
        const session = await auth();
        if (!session?.user) return DEFAULT_HOURS;
        etabId = (session.user as any).etablissementId;
    }

    try {
        await connectDB();
        const hours = await OpeningHours.find({
            etablissementId: etabId,
        }).lean();

        if (hours.length === 0) return DEFAULT_HOURS;

        return DEFAULT_HOURS.map((defaultDay) => {
            const saved = hours.find(
                (h) => h.dayOfWeek === defaultDay.dayOfWeek
            );
            if (!saved) return defaultDay;

            const openingRanges =
                saved.openingRanges && saved.openingRanges.length > 0
                    ? saved.openingRanges
                    : [
                          {
                              from: saved.openFrom ?? "08:00",
                              to: saved.openTo ?? "19:00",
                          },
                      ];

            return {
                dayOfWeek: saved.dayOfWeek,
                isClosed: saved.isClosed,
                openingRanges,
                bookableSlots: saved.bookableSlots ?? [],
            };
        });
    } catch (err) {
        console.error("Erreur récupération horaires:", err);
        return DEFAULT_HOURS;
    }
}

export async function saveOpeningHours(
    hours: OpeningHoursDTO[]
): Promise<{ success: boolean; error?: string }> {
    const session = await auth();
    if (!session?.user) return { success: false, error: "Non autorisé." };

    const etablissementId = (session.user as any).etablissementId;

    try {
        await connectDB();
        await OpeningHours.deleteMany({ etablissementId });
        await OpeningHours.insertMany(
            hours.map((h) => ({ ...h, etablissementId }))
        );
        revalidatePath("/settings/horaire");
        await revalidateSite("/reservations", "/reservation");
        return { success: true };
    } catch (err) {
        console.error("Erreur sauvegarde horaires:", err);
        return { success: false, error: "Une erreur est survenue." };
    }
}

export async function getClosedDays(): Promise<number[]> {
    const hours = await getOpeningHours();
    return hours.filter((h) => h.isClosed).map((h) => h.dayOfWeek);
}
