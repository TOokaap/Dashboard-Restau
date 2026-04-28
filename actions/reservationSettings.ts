"use server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import ReservationSettings from "@/models/reservationSettings.schema";
import { revalidatePath } from "next/cache";
import { revalidateSite } from "./revalidate";

export interface ReservationSettingsDTO {
    slotInterval: 15 | 30 | 60;
    maxCoversPerSlot: number;
    minNoticeHours: number;
    maxAdvanceDays: number;
    notificationEmail: string;
    emailNotificationsEnabled: boolean;
    maxGuestsPerBooking: number;
    floorPlanEnabled: boolean;
    tableReservationEnabled: boolean;
    tableDuration: number;
}

const DEFAULT: ReservationSettingsDTO = {
    slotInterval: 30,
    maxCoversPerSlot: 20,
    minNoticeHours: 2,
    maxAdvanceDays: 30,
    notificationEmail: "",
    emailNotificationsEnabled: true,
    maxGuestsPerBooking: 8,
    floorPlanEnabled: false,
    tableReservationEnabled: false,
    tableDuration: 90,
};

// Accepte un etablissementId optionnel pour les appels sans session (ex: verifyReservationEmail)
export async function getReservationSettings(
    etablissementId?: string
): Promise<ReservationSettingsDTO> {
    let etabId = etablissementId;

    if (!etabId) {
        const session = await auth();
        if (!session?.user) return DEFAULT;
        etabId = (session.user as any).etablissementId;
    }

    try {
        await connectDB();
        const settings = await ReservationSettings.findOne({
            etablissementId: etabId,
        }).lean();
        if (!settings) return DEFAULT;
        return {
            slotInterval: settings.slotInterval as 15 | 30 | 60,
            maxCoversPerSlot: settings.maxCoversPerSlot,
            minNoticeHours: settings.minNoticeHours,
            maxAdvanceDays: settings.maxAdvanceDays,
            notificationEmail: settings.notificationEmail ?? "",
            emailNotificationsEnabled: settings.emailNotificationsEnabled,
            maxGuestsPerBooking: settings.maxGuestsPerBooking,
            floorPlanEnabled: settings.floorPlanEnabled ?? false,
            tableReservationEnabled: settings.tableReservationEnabled ?? false,
            tableDuration: settings.tableDuration ?? 90,
        };
    } catch (error) {
        console.error("Erreur récupération paramètres réservation:", error);
        return DEFAULT;
    }
}

export async function saveReservationSettings(
    data: ReservationSettingsDTO
): Promise<{ success: boolean; error?: string }> {
    const session = await auth();
    if (!session?.user) return { success: false, error: "Non autorisé." };

    const etablissementId = (session.user as any).etablissementId;

    try {
        await connectDB();
        await ReservationSettings.findOneAndUpdate(
            { etablissementId },
            { $set: { ...data, etablissementId } },
            { upsert: true, new: true }
        );

        revalidatePath("/settings/reservation");
        revalidatePath("/reservations");
        await revalidateSite("/reservations", "/reservation");
        return { success: true };
    } catch (error) {
        console.error("Erreur sauvegarde paramètres réservation:", error);
        return { success: false, error: "Une erreur est survenue." };
    }
}
