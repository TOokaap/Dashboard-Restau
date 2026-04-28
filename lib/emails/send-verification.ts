import VerificationEmail from "@/app/emails/verification-email";
import { resend } from "@/lib/resend";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export async function sendVerificationEmail(
    email: string,
    firstName: string,
    date: Date,
    time: string,
    guests: number,
    token: string,
    siteUrl: string | null
) {
    const baseUrl = siteUrl ?? process.env.NEXT_PUBLIC_APP_URL;
    const verificationUrl = `${baseUrl}/reservation/verify?token=${token}`;

    await resend.emails.send({
        from: "onboarding@resend.dev", // à remplacer par ton domaine
        to: email,
        subject: "Confirmez votre réservation",
        react: VerificationEmail({
            firstName,
            date: format(date, "EEEE d MMMM yyyy", { locale: fr }),
            time,
            guests,
            verificationUrl,
        }),
    });
}
