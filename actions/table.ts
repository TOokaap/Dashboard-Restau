"use server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Reservation from "@/models/reservation.schema";
import Table, { ITable, TableShape } from "@/models/table.schema";
import { revalidatePath } from "next/cache";
import { revalidateSite } from "./revalidate";

async function getEtablissementId(): Promise<string | null> {
    const session = await auth();
    if (!session?.user) return null;
    return (session.user as any).etablissementId ?? null;
}

export interface TableDTO {
    _id: string;
    name: string;
    shape: TableShape;
    minCapacity: number;
    maxCapacity: number;
    col: number;
    row: number;
    colSpan: number;
    rowSpan: number;
    zoneId: string;
    isActive: boolean;
}

function serialize(table: ITable): TableDTO {
    return {
        _id: table._id.toString(),
        name: table.name,
        shape: table.shape,
        minCapacity: table.minCapacity,
        maxCapacity: table.maxCapacity,
        col: table.col,
        row: table.row,
        colSpan: table.colSpan,
        rowSpan: table.rowSpan,
        zoneId: table.zoneId.toString(),
        isActive: table.isActive,
    };
}

export async function getTablesByZone(zoneId: string): Promise<TableDTO[]> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return [];

    try {
        await connectDB();
        const tables = await Table.find({ etablissementId, zoneId }).lean();
        return tables.map((t) => ({
            _id: t._id.toString(),
            name: t.name,
            shape: t.shape as TableShape,
            minCapacity: t.minCapacity,
            maxCapacity: t.maxCapacity,
            col: t.col,
            row: t.row,
            colSpan: t.colSpan,
            rowSpan: t.rowSpan,
            zoneId: t.zoneId.toString(),
            isActive: t.isActive,
        }));
    } catch (error) {
        console.error("Erreur récupération tables:", error);
        return [];
    }
}

export async function createTable(
    data: Omit<TableDTO, "_id">
): Promise<{ success: boolean; table?: TableDTO; error?: string }> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();
        const table = await Table.create({ ...data, etablissementId });
        return { success: true, table: serialize(table) };
    } catch (error) {
        console.error("Erreur création table:", error);
        return { success: false, error: "Une erreur est survenue." };
    }
}

export async function updateTable(
    id: string,
    data: Partial<Omit<TableDTO, "_id">>
): Promise<{ success: boolean; error?: string }> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();
        await Table.findOneAndUpdate(
            { _id: id, etablissementId },
            { $set: data }
        );
        return { success: true };
    } catch (error) {
        console.error("Erreur mise à jour table:", error);
        return { success: false, error: "Une erreur est survenue." };
    }
}

export async function deleteTable(id: string): Promise<{
    success: boolean;
    affectedReservations?: number;
    error?: string;
}> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const affected = await Reservation.find({
            etablissementId,
            tableIds: id,
            date: { $gte: today },
            status: { $in: ["pending_confirm", "confirmed", "pending_email"] },
        }).lean();

        const affectedCount = affected.length;

        for (const res of affected) {
            const newTableIds = (res.tableIds as any[]).filter(
                (tid: any) => tid.toString() !== id
            );
            await Reservation.updateOne(
                { _id: res._id },
                {
                    $set: {
                        tableIds: newTableIds,
                        tableSource:
                            newTableIds.length === 0 ? null : res.tableSource,
                    },
                }
            );
        }

        await Table.findOneAndDelete({ _id: id, etablissementId });

        revalidatePath("/settings/plan-de-salle");
        await revalidateSite("/reservations", "/reservation");
        return { success: true, affectedReservations: affectedCount };
    } catch (error) {
        console.error("Erreur suppression table:", error);
        return { success: false, error: "Une erreur est survenue." };
    }
}

function timeToMinutes(time: string): number {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
}

export async function getOccupiedTableIds(
    date: string,
    time: string,
    duration: number = 90
): Promise<string[]> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return [];

    try {
        await connectDB();

        const start = new Date(date);
        start.setHours(0, 0, 0, 0);
        const end = new Date(date);
        end.setHours(23, 59, 59, 999);

        const reservations = await Reservation.find({
            etablissementId,
            date: { $gte: start, $lte: end },
            tableIds: { $not: { $size: 0 } },
            status: { $in: ["pending_confirm", "confirmed"] },
        })
            .select("tableIds time")
            .lean();

        const queryMin = timeToMinutes(time);

        return [
            ...new Set(
                reservations
                    .filter((r) => {
                        const resMin = timeToMinutes(r.time);
                        return (
                            resMin <= queryMin && queryMin < resMin + duration
                        );
                    })
                    .flatMap(
                        (r) => r.tableIds?.map((id: any) => id.toString()) ?? []
                    )
            ),
        ];
    } catch (error) {
        console.error("Erreur récupération tables occupées:", error);
        return [];
    }
}

export async function saveZoneTables(
    zoneId: string,
    tables: TableDTO[]
): Promise<{
    success: boolean;
    tables?: TableDTO[];
    affectedReservations?: number;
    error?: string;
}> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        const isRealId = (id: string) => /^[0-9a-fA-F]{24}$/.test(id);

        const existing = await Table.find({ etablissementId, zoneId })
            .select("_id")
            .lean();
        const existingIds = new Set(existing.map((t) => t._id.toString()));

        const keptIds = new Set(
            tables.filter((t) => isRealId(t._id)).map((t) => t._id)
        );

        const toDelete = [...existingIds].filter((id) => !keptIds.has(id));

        let affectedCount = 0;

        if (toDelete.length > 0) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const affectedRes = await Reservation.find({
                etablissementId,
                tableIds: { $in: toDelete },
                date: { $gte: today },
                status: {
                    $in: ["pending_confirm", "confirmed", "pending_email"],
                },
            }).lean();

            affectedCount = affectedRes.length;

            for (const res of affectedRes) {
                const newTableIds = (res.tableIds as any[]).filter(
                    (id: any) => !toDelete.includes(id.toString())
                );
                await Reservation.updateOne(
                    { _id: res._id },
                    {
                        $set: {
                            tableIds: newTableIds,
                            tableSource:
                                newTableIds.length === 0
                                    ? null
                                    : res.tableSource,
                        },
                    }
                );
            }

            await Table.deleteMany({ etablissementId, _id: { $in: toDelete } });
        }

        const savedTables: TableDTO[] = [];

        for (const table of tables) {
            const { _id, ...data } = table;

            if (isRealId(_id)) {
                await Table.findOneAndUpdate(
                    { _id, etablissementId },
                    { $set: { ...data, zoneId } }
                );
                savedTables.push(table);
            } else {
                const created = await Table.create({
                    ...data,
                    zoneId,
                    etablissementId,
                });
                savedTables.push({
                    _id: created._id.toString(),
                    name: created.name,
                    shape: created.shape as TableShape,
                    minCapacity: created.minCapacity,
                    maxCapacity: created.maxCapacity,
                    col: created.col,
                    row: created.row,
                    colSpan: created.colSpan,
                    rowSpan: created.rowSpan,
                    zoneId: created.zoneId.toString(),
                    isActive: created.isActive,
                });
            }
        }

        revalidatePath("/settings/plan-de-salle");
        revalidatePath("/reservations");
        await revalidateSite("/reservations", "/reservation");
        return {
            success: true,
            tables: savedTables,
            affectedReservations: affectedCount,
        };
    } catch (error) {
        console.error("Erreur sauvegarde tables:", error);
        return { success: false, error: "Une erreur est survenue." };
    }
}
