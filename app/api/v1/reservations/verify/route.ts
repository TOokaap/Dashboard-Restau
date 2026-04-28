// app/api/v1/reservations/verify/route.ts
import { type NextRequest } from "next/server";
import connectDB from "@/lib/mongodb";
import Reservation from "@/models/reservation.schema";
import { getReservationSettings } from "@/actions/reservationSettings";
import { sendAdminNotification } from "@/lib/emails/send-admin-notification";

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token) {
        return Response.json({ error: "Token manquant" }, { status: 400 });
    }

    try {
        await connectDB();

        const reservation = await Reservation.findOne({
            emailToken: token,
            emailTokenExpiresAt: { $gt: new Date() },
            status: "pending_email",
        });

        if (!reservation) {
            return Response.json(
                { error: "Lien invalide ou expiré." },
                { status: 404 }
            );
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

        return Response.json({ success: true });
    } catch (error) {
        console.error("Erreur vérification email:", error);
        return Response.json(
            { error: "Une erreur est survenue." },
            { status: 500 }
        );
    }
}
