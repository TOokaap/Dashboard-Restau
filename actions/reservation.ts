"use server";

import { auth } from "@/auth";
import { sendVerificationEmail } from "@/lib/emails/send-verification";
import connectDB from "@/lib/mongodb";
import BlockedSlot from "@/models/blockedSlot.schema";
import Etablissement from "@/models/etablissement.schema";
import Reservation from "@/models/reservation.schema";
import ReservationSettings from "@/models/reservationSettings.schema";
import Table from "@/models/table.schema";
import ZoneClosure from "@/models/zoneClosure.schema";
import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { getReservationSettings } from "./reservationSettings";
import { sendAdminNotification } from "@/lib/emails/send-admin-notification";
import { sendConfirmationEmail } from "@/lib/emails/send-confirmation";
import { sendRefusalEmail } from "@/lib/emails/send-refusal";
import { revalidateSite } from "./revalidate";

interface ReservationFormData {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    date: string;
    time: string;
    guests: number;
    message?: string;
    tableIds?: string[];
}

export interface IReservationAdmin {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    date: string;
    time: string;
    guests: number;
    message?: string;
    tableIds: string[];
    tableSource: "client" | "admin" | null;
    status:
        | "pending_email"
        | "pending_confirm"
        | "confirmed"
        | "refused"
        | "cancelled";
}

// Helper pour extraire l'etablissementId de la session
async function getEtablissementId(): Promise<string | null> {
    const session = await auth();
    if (!session?.user) return null;
    return (session.user as any).etablissementId ?? null;
}

// Appelée depuis le site public — pas de session, etablissementId passé en param
export async function createReservation(
    data: ReservationFormData,
    etablissementId: string
) {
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
            if (floorPlanBlock) {
                tableIds = [];
            }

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

                // Exclure les zones inactives (isActive: false)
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
                tableIds = tableIds.filter((id) =>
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

        const etab = await Etablissement.findById(etablissementId)
            .select("siteUrl")
            .lean();
        await sendVerificationEmail(
            data.email,
            data.firstName,
            new Date(data.date),
            data.time,
            data.guests,
            emailToken,
            (etab as any)?.siteUrl ?? null
        );

        revalidatePath("/");
        await revalidateSite("/reservations", "/reservation");
        return { success: true };
    } catch (error) {
        console.error("Erreur création réservation:", error);
        return {
            success: false,
            error: "Une erreur est survenue, veuillez réessayer.",
        };
    }
}

// Appelée via lien email — lookup global par token, pas de session
export async function verifyReservationEmail(token: string) {
    try {
        await connectDB();

        const reservation = await Reservation.findOne({
            emailToken: token,
            emailTokenExpiresAt: { $gt: new Date() },
            status: "pending_email",
        });

        if (!reservation) {
            return { success: false, error: "Lien invalide ou expiré." };
        }

        reservation.status = "pending_confirm";
        reservation.emailVerifiedAt = new Date();
        await reservation.save();

        const settings = await getReservationSettings(
            reservation.etablissementId.toString()
        );

        if (settings.emailNotificationsEnabled) {
            const toEmail =
                settings.notificationEmail || process.env.ADMIN_EMAIL!;
            await sendAdminNotification(reservation, toEmail);
        }

        return { success: true };
    } catch (error) {
        console.error("Erreur vérification email:", error);
        return { success: false, error: "Une erreur est survenue." };
    }
}

export async function confirmReservation(id: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        const reservation = await Reservation.findOne({
            _id: id,
            etablissementId,
        });

        if (!reservation) {
            return { success: false, error: "Réservation introuvable." };
        }

        if (reservation.status !== "pending_confirm") {
            return {
                success: false,
                error: "Cette réservation ne peut pas être confirmée.",
            };
        }

        const settings = await ReservationSettings.findOne({
            etablissementId,
        }).lean();
        if (
            settings?.tableReservationEnabled &&
            reservation.tableIds.length === 0
        ) {
            return {
                success: false,
                error: "Veuillez d'abord assigner une table depuis le plan de salle.",
            };
        }

        reservation.status = "confirmed";
        await reservation.save();
        await sendConfirmationEmail(reservation);
        revalidatePath("/");
        await revalidateSite("/reservations", "/reservation");

        return { success: true };
    } catch (err) {
        console.error("Erreur confirmation réservation:", err);
        return { success: false, error: "Une erreur est survenue." };
    }
}

export async function refuseReservation(id: string, message?: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        const reservation = await Reservation.findOne({
            _id: id,
            etablissementId,
        });

        if (!reservation) {
            return { success: false, error: "Réservation introuvable." };
        }

        if (reservation.status !== "pending_confirm") {
            return {
                success: false,
                error: "Cette réservation ne peut pas être refusée.",
            };
        }

        reservation.status = "refused";
        await reservation.save();

        await sendRefusalEmail(reservation, message);

        revalidatePath("/");
        await revalidateSite("/reservations", "/reservation");
        return { success: true };
    } catch (err) {
        console.error("Erreur refus réservation:", err);
        return { success: false, error: "Une erreur est survenue." };
    }
}

export async function getReservations() {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return [];

    try {
        await connectDB();
        const reservations = await Reservation.find({ etablissementId }).lean();
        return reservations.map((r) => ({
            ...r,
            _id: r._id.toString(),
            etablissementId: r.etablissementId.toString(),
            date: r.date.toISOString(),
            createdAt: (r as any).createdAt?.toISOString() ?? null,
            updatedAt: (r as any).updatedAt?.toISOString() ?? null,
            emailVerifiedAt: (r as any).emailVerifiedAt?.toISOString() ?? null,
            emailTokenExpiresAt:
                (r as any).emailTokenExpiresAt?.toISOString() ?? null,
            tableIds: r.tableIds?.map((id: any) => id.toString()) ?? [],
            tableSource: (r as any).tableSource ?? null,
        }));
    } catch (error) {
        console.error("Erreur récupération des réservations:", error);
        return [];
    }
}

export async function getBookedCoversPerSlot(
    date: string
): Promise<Record<string, number>> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return {};

    try {
        await connectDB();
        const start = new Date(date);
        start.setHours(0, 0, 0, 0);
        const end = new Date(date);
        end.setHours(23, 59, 59, 999);

        const reservations = await Reservation.find({
            etablissementId,
            date: { $gte: start, $lte: end },
            status: { $in: ["pending_confirm", "confirmed"] },
        }).lean();

        const covers: Record<string, number> = {};
        for (const r of reservations) {
            covers[r.time] = (covers[r.time] ?? 0) + r.guests;
        }
        return covers;
    } catch (error) {
        console.error("Erreur récupération couverts:", error);
        return {};
    }
}

export async function assignTablesToReservation(
    reservationId: string,
    tableIds: string[]
) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();
        const reservation = await Reservation.findOne({
            _id: reservationId,
            etablissementId,
        });
        if (!reservation)
            return { success: false, error: "Réservation introuvable." };
        reservation.tableIds = tableIds as any;
        reservation.tableSource = tableIds.length > 0 ? "admin" : null;
        await reservation.save();
        revalidatePath("/reservations");
        await revalidateSite("/reservations", "/reservation");
        return { success: true };
    } catch (error) {
        console.error("Erreur assignation tables:", error);
        return { success: false, error: "Une erreur est survenue." };
    }
}

export async function getActionableReservations(): Promise<{
    count: number;
    reservations: IReservationAdmin[];
}> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { count: 0, reservations: [] };

    await connectDB();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const settings = await ReservationSettings.findOne({
        etablissementId,
    }).lean();
    const tableReservationEnabled = settings?.tableReservationEnabled ?? false;

    const orConditions: any[] = [{ status: "pending_confirm" }];
    if (tableReservationEnabled) {
        orConditions.push({
            status: { $in: ["pending_confirm", "confirmed"] },
            tableIds: { $size: 0 },
        });
    }

    const reservations = await Reservation.find({
        etablissementId,
        date: { $gte: today },
        status: { $in: ["pending_confirm", "confirmed"] },
        $or: orConditions,
    })
        .sort({ date: 1, time: 1 })
        .lean();

    const serialized = reservations.map((r: any) => ({
        _id: r._id.toString(),
        etablissementId: r.etablissementId.toString(),
        firstName: r.firstName,
        lastName: r.lastName,
        email: r.email,
        phone: r.phone,
        date: r.date.toISOString(),
        time: r.time,
        guests: r.guests,
        message: r.message ?? null,
        status: r.status,
        tableIds: r.tableIds?.map((id: any) => id.toString()) ?? [],
        tableSource: r.tableSource ?? null,
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
    }));

    return { count: serialized.length, reservations: serialized };
}

export async function createReservationAdmin(data: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    date: string;
    time: string;
    guests: number;
    message?: string;
}): Promise<
    | { success: true; reservation: IReservationAdmin }
    | { success: false; error: string }
> {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        const emailToken = randomBytes(32).toString("hex");
        const emailTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        const created = await Reservation.create({
            ...data,
            etablissementId,
            date: new Date(data.date),
            status: "confirmed",
            tableIds: [],
            tableSource: null,
            emailToken,
            emailTokenExpiresAt,
            emailVerifiedAt: new Date(),
        });

        revalidatePath("/reservations");
        await revalidateSite("/reservations", "/reservation");

        return {
            success: true,
            reservation: {
                _id: created._id.toString(),
                firstName: created.firstName,
                lastName: created.lastName,
                email: created.email,
                phone: created.phone,
                date: created.date.toISOString(),
                time: created.time,
                guests: created.guests,
                message: created.message,
                tableIds: [],
                tableSource: null,
                status: "confirmed",
            },
        };
    } catch (error) {
        console.error("Erreur création réservation admin:", error);
        return {
            success: false,
            error: "Une erreur est survenue, veuillez réessayer.",
        };
    }
}
