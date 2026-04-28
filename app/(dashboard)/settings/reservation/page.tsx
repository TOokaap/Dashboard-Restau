import { getReservationSettings } from "@/actions/reservationSettings";
import { ReservationSettingsForm } from "@/components/dashboard/settings/reservation/ReservationSettingsForm";

export default async function SettingsReservationPage() {
    const settings = await getReservationSettings();

    return (
        <div className="max-w-2xl flex flex-col gap-8 pb-12">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold">Réservations</h1>
                <p className="text-muted-foreground text-sm">
                    Définissez les règles de prise de réservation : intervalles
                    de créneaux, nombre de couverts, délais min/max, et
                    paramètres de notification.
                </p>
            </div>
            <ReservationSettingsForm settings={settings} />
        </div>
    );
}
