import { getOpeningHours } from "@/actions/openingHours";
import { OpeningHoursForm } from "@/components/dashboard/settings/ClosedDaysForm";

export default async function SettingsHorairePage() {
    const hours = await getOpeningHours();
    return (
        <div className="max-w-2xl flex flex-col gap-8">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold">Horaires</h1>
                <p className="text-muted-foreground text-sm">
                    Configurez vos jours et horaires d'ouverture. Ces
                    informations seront utilisées pour afficher les créneaux
                    disponibles dans le formulaire de réservation en ligne.
                </p>
            </div>
            <OpeningHoursForm hours={hours} />
        </div>
    );
}
