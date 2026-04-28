import { getOpeningHours } from "@/actions/openingHours";
import { getReservationSettings } from "@/actions/reservationSettings";
import { getTablesByZone, TableDTO } from "@/actions/table";
import { getZones } from "@/actions/zone";
import { getZoneClosures } from "@/actions/zoneClosure";
import FloorPlanEditor from "@/components/dashboard/settings/floor-plan/FloorPlanEditor";
import { FloorPlanSettingsForm } from "@/components/dashboard/settings/floor-plan/FloorPlanSettingsForm";

export default async function FloorPlanPage() {
    const settings = await getReservationSettings();

    const [zones, zoneClosures, openingHours] = await Promise.all([
        settings.floorPlanEnabled ? getZones() : Promise.resolve([]),
        settings.floorPlanEnabled ? getZoneClosures() : Promise.resolve([]),
        settings.floorPlanEnabled ? getOpeningHours() : Promise.resolve([]),
    ]);

    const tablesByZone: Record<string, TableDTO[]> = {};
    if (settings.floorPlanEnabled) {
        await Promise.all(
            zones.map(async (zone) => {
                tablesByZone[zone._id] = await getTablesByZone(zone._id);
            })
        );
    }

    return (
        <div className="flex flex-col gap-8 pb-12">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold">Plan de salle</h1>
                <p className="text-muted-foreground text-sm">
                    Activez la réservation par table et configurez votre plan de
                    salle.
                </p>
            </div>

            <FloorPlanSettingsForm settings={settings} />

            {settings.floorPlanEnabled && (
                <>
                    <hr />
                    <div className="h-[75vh] min-h-[500px] overflow-hidden flex flex-col">
                        <FloorPlanEditor
                            initialZones={zones}
                            initialTablesByZone={tablesByZone}
                        />
                    </div>
                </>
            )}
        </div>
    );
}
