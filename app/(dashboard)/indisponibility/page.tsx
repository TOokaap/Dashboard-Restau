import { getReservationSettings } from "@/actions/reservationSettings";
import { getZones } from "@/actions/zone";
import { getZoneClosures } from "@/actions/zoneClosure";
import { getOpeningHours } from "@/actions/openingHours";
import ZoneClosureManager from "@/components/dashboard/settings/floor-plan/ZoneClosureManager";

export default async function IndisponibilityPage() {
    const [settings, zoneClosures, openingHours] = await Promise.all([
        getReservationSettings(),
        getZoneClosures(),
        getOpeningHours(),
    ]);

    const zones = settings.floorPlanEnabled ? await getZones() : [];

    return (
        <div className="flex-1 overflow-y-auto p-6">
            <div className="flex flex-col gap-6 max-w-3xl mx-auto">
                <div>
                    <h1 className="text-2xl font-semibold">Indisponibilités</h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        Bloquez des journées entières ou des services
                        spécifiques — pour tout le restaurant ou une zone en
                        particulier.
                    </p>
                </div>

                <ZoneClosureManager
                    zones={zones}
                    initialClosures={zoneClosures}
                    openingHours={openingHours}
                    floorPlanEnabled={settings.floorPlanEnabled}
                />
            </div>
        </div>
    );
}
