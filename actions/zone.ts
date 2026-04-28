"use server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Reservation from "@/models/reservation.schema";
import Table from "@/models/table.schema";
import Zone, { IZone } from "@/models/zone.schema";
import { revalidatePath } from "next/cache";
import { revalidateSite } from "./revalidate";

async function getEtablissementId(): Promise<string | null> {
    const session = await auth();
    if (!session?.user) return null;
    return (session.user as any).etablissementId ?? null;
}

export interface ZoneDTO {
    _id: string;
    name: string;
    gridCols: number;
    gridRows: number;
    isActive: boolean;
    disabledReason?: string;
    order: number;
}

function serialize(zone: IZone): ZoneDTO {
    return {
        _id: zone._id.toString(),
        name: zone.name,
        gridCols: zone.gridCols,
        gridRows: zone.gridRows,
        isActive: zone.isActive,
        disabledReason: zone.disabledReason,
        order: zone.order,
    };
}

export async function getZones(): Promise<ZoneDTO[]> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return [];

    try {
        await connectDB();
        const zones = await Zone.find({ etablissementId })
            .sort({ order: 1 })
            .lean();
        return zones.map((z) => ({
            _id: z._id.toString(),
            name: z.name,
            gridCols: z.gridCols,
            gridRows: z.gridRows,
            isActive: z.isActive,
            disabledReason: z.disabledReason,
            order: z.order,
        }));
    } catch (error) {
        console.error("Erreur récupération zones:", error);
        return [];
    }
}

export async function createZone(
    data: Omit<ZoneDTO, "_id">
): Promise<{ success: boolean; zone?: ZoneDTO; error?: string }> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();
        const count = await Zone.countDocuments({ etablissementId });
        const zone = await Zone.create({
            ...data,
            etablissementId,
            order: count,
        });
        revalidatePath("/settings/plan-de-salle");
        revalidatePath("/reservations");
        await revalidateSite("/reservations", "/reservation");
        return { success: true, zone: serialize(zone) };
    } catch (error) {
        console.error("Erreur création zone:", error);
        return { success: false, error: "Une erreur est survenue." };
    }
}

export async function updateZone(
    id: string,
    data: Partial<Omit<ZoneDTO, "_id">>
): Promise<{ success: boolean; error?: string }> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();
        await Zone.findOneAndUpdate(
            { _id: id, etablissementId },
            { $set: data }
        );
        revalidatePath("/settings/plan-de-salle");
        revalidatePath("/reservations");
        await revalidateSite("/reservations", "/reservation");
        return { success: true };
    } catch (error) {
        console.error("Erreur mise à jour zone:", error);
        return { success: false, error: "Une erreur est survenue." };
    }
}

export async function reorderZones(
    orderedIds: string[]
): Promise<{ success: boolean; error?: string }> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();
        await Promise.all(
            orderedIds.map((id, index) =>
                Zone.findOneAndUpdate(
                    { _id: id, etablissementId },
                    { $set: { order: index } }
                )
            )
        );
        revalidatePath("/settings/plan-de-salle");
        revalidatePath("/reservations");
        return { success: true };
    } catch (error) {
        console.error("Erreur réordonnage zones:", error);
        return { success: false, error: "Une erreur est survenue." };
    }
}

export async function deleteZone(
    id: string
): Promise<{ success: boolean; error?: string }> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        const tables = await Table.find({ etablissementId, zoneId: id })
            .select("_id")
            .lean();
        const tableIds = tables.map((t) => t._id);

        if (tableIds.length > 0) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const futurReservations = await Reservation.countDocuments({
                etablissementId,
                tableIds: { $elemMatch: { $in: tableIds } },
                date: { $gte: today },
                status: { $in: ["pending_confirm", "confirmed"] },
            });

            if (futurReservations > 0) {
                return {
                    success: false,
                    error: `Impossible de supprimer cette zone : ${futurReservations} réservation(s) future(s) sont associées à ses tables.`,
                };
            }

            await Table.deleteMany({ etablissementId, zoneId: id });
        }

        await Zone.findOneAndDelete({ _id: id, etablissementId });
        revalidatePath("/settings/plan-de-salle");
        revalidatePath("/reservations");
        await revalidateSite("/reservations", "/reservation");
        return { success: true };
    } catch (error) {
        console.error("Erreur suppression zone:", error);
        return { success: false, error: "Une erreur est survenue." };
    }
}
