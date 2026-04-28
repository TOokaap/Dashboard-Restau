import { resend } from "@/lib/resend";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { IReservation } from "@/lib/models/reservation.schema";
import ConfirmationEmail from "@/app/emails/confirmation-email";


export async function sendConfirmationEmail(reservation: IReservation) {

    await resend.emails.send({
        from: "onboarding@resend.dev",
        to: reservation.email,
        subject: "Votre réservation est confirmée",
        react: ConfirmationEmail({
            firstName: reservation.firstName,
            date: format(reservation.date, "EEEE d MMMM yyyy", { locale: fr }),
            time: reservation.time,
            guests: reservation.guests,
            
        }),
    });
}
