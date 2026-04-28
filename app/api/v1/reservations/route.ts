// app/api/v1/reservations/route.ts
import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import Reservation from "@/models/reservation.schema";
import BlockedSlot from "@/models/blockedSlot.schema";
import Table from "@/models/table.schema";
import ZoneClosure from "@/models/zoneClosure.schema";
import { randomBytes } from "crypto";
import { sendVerificationEmail } from "@/lib/emails/send-verification";
import { reservationFormSchema } from "@/lib/validations/reservationValidation";

export async function POST(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    const body = await request.json();
    const validated = reservationFormSchema.safeParse(body);

    if (!validated.success) {
        return Response.json(
            {
                error: "Données invalides",
                errors: validated.error.flatten().fieldErrors,
            },
            { status: 422 }
        );
    }

    const data = validated.data;
    const etablissementId = etablissement._id;

    try {
        await connectDB();

        let tableIds = data.tableIds ?? [];

        if (tableIds.length > 0) {
            const reservationDate = new Date(data.date);
            const dateStart = new Date(reservationDate);
            dateStart.setHours(0, 0, 0, 0);
            const dateEnd = new Date(reservationDate);
            dateEnd.setHours(23, 59, 59, 999);

            const floorPlanBlock = await BlockedSlot.findOne({
                etablissementId,
                date: { $gte: dateStart, $lte: dateEnd },
                type: "slot",
                time: data.time,
                blockType: "floor_plan_only",
            });
            if (floorPlanBlock) tableIds = [];

            if (tableIds.length > 0) {
                const tables = await Table.find({
                    _id: { $in: tableIds },
                    etablissementId,
                })
                    .select("zoneId")
                    .lean();

                const zoneIds = [
                    ...new Set(tables.map((t) => t.zoneId.toString())),
                ];

                const Zone = (await import("@/models/zone.schema")).default;
                const inactiveZones = await Zone.find({
                    etablissementId,
                    _id: { $in: zoneIds },
                    isActive: false,
                })
                    .select("_id")
                    .lean();
                const inactiveZoneIds = new Set(
                    inactiveZones.map((z: any) => z._id.toString())
                );

                const closures = await ZoneClosure.find({
                    etablissementId,
                    zoneId: { $in: zoneIds },
                    date: { $gte: dateStart, $lte: dateEnd },
                }).lean();

                const closedZoneIds = new Set(
                    closures
                        .filter((c) => {
                            if (c.slotRanges.length === 0) return true;
                            return c.slotRanges.some(
                                (r: { from: string; to: string }) =>
                                    r.from <= data.time && data.time < r.to
                            );
                        })
                        .map((c) => c.zoneId.toString())
                );

                const validTables = tables.filter(
                    (t) =>
                        !closedZoneIds.has(t.zoneId.toString()) &&
                        !inactiveZoneIds.has(t.zoneId.toString())
                );
                tableIds = tableIds.filter((id: string) =>
                    validTables.some((t) => t._id.toString() === id)
                );
            }
        }

        const emailToken = randomBytes(32).toString("hex");
        const emailTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        await Reservation.create({
            ...data,
            etablissementId,
            date: new Date(data.date),
            status: "pending_email",
            tableIds,
            tableSource: tableIds.length > 0 ? "client" : null,
            emailToken,
            emailTokenExpiresAt,
        });

        await sendVerificationEmail(
            data.email,
            data.firstName,
            new Date(data.date),
            data.time,
            data.guests,
            emailToken,
            etablissement.siteUrl ?? null
        );

        return Response.json({ success: true }, { status: 201 });
    } catch (error) {
        console.error("Erreur création réservation:", error);
        return Response.json(
            { error: "Une erreur est survenue, veuillez réessayer." },
            { status: 500 }
        );
    }
}
