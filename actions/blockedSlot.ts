"use server";

import { auth } from "@/auth";
import { SelectedSlot } from "@/components/dashboard/reservations/ReservationCalendar";
import connectDB from "@/lib/mongodb";
import BlockedSlot from "@/models/blockedSlot.schema";

async function getEtablissementId(): Promise<string | null> {
    const session = await auth();
    if (!session?.user) return null;
    return (session.user as any).etablissementId ?? null;
}

export interface BlockedSlotDTO {
    _id: string;
    type: "day" | "slot";
    date: string;
    time?: string;
    timeFrom?: string;
    timeTo?: string;
    reason?: string;
    blockType: "full" | "floor_plan_only";
}

export async function getBlockedSlots(): Promise<BlockedSlotDTO[]> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return [];

    try {
        await connectDB();
        const slots = await BlockedSlot.find({ etablissementId }).lean();
        return slots.map((s) => ({
            _id: s._id.toString(),
            type: s.type,
            date: s.date.toISOString(),
            time: s.time ?? undefined,
            timeFrom: s.timeFrom ?? undefined,
            timeTo: s.timeTo ?? undefined,
            reason: s.reason ?? undefined,
            blockType: (s.blockType as "full" | "floor_plan_only") ?? "full",
        }));
    } catch (err) {
        console.error("Erreur récupération blocages:", err);
        return [];
    }
}

export async function saveBlockedSlots(
    slots: SelectedSlot[]
): Promise<{ success: boolean; error?: string }> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();
        await BlockedSlot.deleteMany({
            etablissementId,
            blockType: { $ne: "floor_plan_only" },
        });
        if (slots.length > 0) {
            await BlockedSlot.insertMany(
                slots.map((s) => ({
                    etablissementId,
                    type: s.type,
                    date: s.date,
                    time: s.type === "slot" ? s.time : undefined,
                    blockType: "full",
                }))
            );
        }
        return { success: true };
    } catch (err) {
        console.error("Erreur sauvegarde blocages:", err);
        return { success: false, error: "Une erreur est survenue." };
    }
}

export async function toggleFloorPlanBlock(
    dateISO: string,
    time: string
): Promise<{ success: boolean; blocked: boolean; error?: string }> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId)
        return { success: false, blocked: false, error: "Non autorisé." };

    try {
        await connectDB();
        const date = new Date(dateISO + "T00:00:00.000Z");
        const end = new Date(dateISO + "T23:59:59.999Z");

        const existing = await BlockedSlot.findOne({
            etablissementId,
            date: { $gte: date, $lte: end },
            type: "slot",
            time,
            blockType: "floor_plan_only",
        });

        if (existing) {
            await existing.deleteOne();
            return { success: true, blocked: false };
        } else {
            await BlockedSlot.create({
                etablissementId,
                type: "slot",
                date,
                time,
                blockType: "floor_plan_only",
            });
            return { success: true, blocked: true };
        }
    } catch (err) {
        console.error("Erreur toggle floor plan block:", err);
        return { success: false, blocked: false, error: "Une erreur est survenue." };
    }
}

export async function toggleFloorPlanBlockService(
    dateISO: string,
    timeFrom: string,
    timeTo: string
): Promise<{ success: boolean; blocked: boolean; error?: string }> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId)
        return { success: false, blocked: false, error: "Non autorisé." };

    try {
        await connectDB();
        const date = new Date(dateISO + "T00:00:00.000Z");
        const end = new Date(dateISO + "T23:59:59.999Z");

        const existing = await BlockedSlot.findOne({
            etablissementId,
            date: { $gte: date, $lte: end },
            blockType: "floor_plan_only",
            timeFrom,
            timeTo,
        });

        if (existing) {
            await existing.deleteOne();
            return { success: true, blocked: false };
        } else {
            await BlockedSlot.create({
                etablissementId,
                type: "slot",
                date,
                blockType: "floor_plan_only",
                timeFrom,
                timeTo,
            });
            return { success: true, blocked: true };
        }
    } catch (err) {
        console.error("Erreur toggle service block:", err);
        return { success: false, blocked: false, error: "Une erreur est survenue." };
    }
}
