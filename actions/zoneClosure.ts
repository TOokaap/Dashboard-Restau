"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import ZoneClosure from "@/models/zoneClosure.schema";
import { revalidateSite } from "./revalidate";

async function getEtablissementId(): Promise<string | null> {
    const session = await auth();
    if (!session?.user) return null;
    return (session.user as any).etablissementId ?? null;
}

export interface SlotRangeDTO {
    from: string;
    to: string;
}

export interface ZoneClosureDTO {
    _id: string;
    zoneId: string | null;
    date: string;
    slotRanges: SlotRangeDTO[];
    reason?: string;
}

export async function getZoneClosures(): Promise<ZoneClosureDTO[]> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return [];

    try {
        await connectDB();
        const closures = await ZoneClosure.find({ etablissementId }).lean();
        return closures.map((c) => ({
            _id: c._id.toString(),
            zoneId: c.zoneId ? c.zoneId.toString() : null,
            date: c.date.toISOString(),
            slotRanges: c.slotRanges,
            reason: c.reason ?? undefined,
        }));
    } catch (err) {
        console.error("Erreur récupération fermetures:", err);
        return [];
    }
}

export async function upsertZoneClosure(
    zoneId: string | null,
    dateISO: string,
    slotRanges: SlotRangeDTO[],
    reason?: string
): Promise<{ success: boolean; error?: string }> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();
        const date = new Date(dateISO);
        date.setHours(0, 0, 0, 0);
        await ZoneClosure.findOneAndUpdate(
            { etablissementId, zoneId: zoneId ?? null, date },
            { $set: { slotRanges, reason: reason ?? null } },
            { upsert: true, new: true }
        );
        revalidatePath("/reservations");
        revalidatePath("/indisponibility");
        await revalidateSite("/reservations", "/reservation");
        return { success: true };
    } catch (err) {
        console.error("Erreur upsert fermeture:", err);
        return { success: false, error: "Une erreur est survenue." };
    }
}

export async function deleteZoneClosure(
    zoneId: string | null,
    dateISO: string
): Promise<{ success: boolean; error?: string }> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();
        const date = new Date(dateISO);
        date.setHours(0, 0, 0, 0);
        await ZoneClosure.deleteOne({
            etablissementId,
            zoneId: zoneId ?? null,
            date,
        });
        revalidatePath("/reservations");
        revalidatePath("/indisponibility");
        await revalidateSite("/reservations", "/reservation");
        return { success: true };
    } catch (err) {
        console.error("Erreur suppression fermeture:", err);
        return { success: false, error: "Une erreur est survenue." };
    }
}

export async function upsertZoneClosureRange(
    zoneId: string | null,
    dateFrom: string,
    dateTo: string,
    reason?: string
): Promise<{ success: boolean; error?: string }> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        const start = new Date(dateFrom);
        start.setHours(0, 0, 0, 0);
        const end = new Date(dateTo);
        end.setHours(0, 0, 0, 0);

        const dates: Date[] = [];
        const current = new Date(start);
        while (current <= end) {
            dates.push(new Date(current));
            current.setDate(current.getDate() + 1);
        }

        const zoneObjectId = zoneId
            ? new mongoose.Types.ObjectId(zoneId)
            : null;

        await Promise.all(
            dates.map((date) =>
                ZoneClosure.findOneAndUpdate(
                    { etablissementId, zoneId: zoneObjectId, date },
                    {
                        etablissementId,
                        zoneId: zoneObjectId,
                        date,
                        slotRanges: [],
                        reason,
                    },
                    { upsert: true }
                )
            )
        );

        revalidatePath("/indisponibility");
        revalidatePath("/reservations");
        await revalidateSite("/reservations", "/reservation");

        return { success: true };
    } catch (err) {
        console.error("Erreur upsertZoneClosureRange:", err);
        return { success: false, error: "Une erreur est survenue." };
    }
}

export async function deleteZoneClosureRange(
    zoneId: string | null,
    dateFrom: string,
    dateTo: string
): Promise<{ success: boolean; error?: string }> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();
        const start = new Date(dateFrom);
        start.setHours(0, 0, 0, 0);
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);

        const zoneObjectId = zoneId
            ? new mongoose.Types.ObjectId(zoneId)
            : null;

        await ZoneClosure.deleteMany({
            etablissementId,
            zoneId: zoneObjectId,
            date: { $gte: start, $lte: end },
        });

        revalidatePath("/indisponibility");
        revalidatePath("/reservations");
        await revalidateSite("/reservations", "/reservation");

        return { success: true };
    } catch (err) {
        console.error("Erreur deleteZoneClosureRange:", err);
        return { success: false, error: "Une erreur est survenue." };
    }
}
