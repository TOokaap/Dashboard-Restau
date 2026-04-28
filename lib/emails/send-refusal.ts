import { resend } from "@/lib/resend";

import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { IReservation } from "@/lib/models/reservation.schema";
import RefusalEmail from "@/app/emails/refusal-email";

export async function sendRefusalEmail(
    reservation: IReservation,
    message?: string
) {
    await resend.emails.send({
        from: "onboarding@resend.dev",
        to: reservation.email,
        subject: "Votre demande de réservation",
        react: RefusalEmail({
            firstName: reservation.firstName,
            date: format(reservation.date, "EEEE d MMMM yyyy", { locale: fr }),
            time: reservation.time,
            message,
        }),
    });
}
