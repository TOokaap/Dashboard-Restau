import { resend } from "@/lib/resend";

import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { IReservation } from "@/lib/models/reservation.schema";
import AdminNotificationEmail from "@/app/emails/notification-email";

export async function sendAdminNotification(
    reservation: IReservation,
    toEmail: string
) {
    

    await resend.emails.send({
        from: "onboarding@resend.dev",
        to: toEmail,
        subject: `Nouvelle réservation — ${reservation.firstName} ${reservation.lastName}`,
        react: AdminNotificationEmail({
            firstName: reservation.firstName,
            lastName: reservation.lastName,
            email: reservation.email,
            phone: reservation.phone,
            date: format(reservation.date, "EEEE d MMMM yyyy", { locale: fr }),
            time: reservation.time,
            guests: reservation.guests,
            message: reservation.message,
            
        }),
    });
}
