import { getBlockedSlots } from "@/actions/blockedSlot";
import { getReservations } from "@/actions/reservation";
import { getReservationSettings } from "@/actions/reservationSettings";
import { getZones } from "@/actions/zone";
import { getTablesByZone } from "@/actions/table";
import { getOpeningHours } from "@/actions/openingHours";
import { getZoneClosures } from "@/actions/zoneClosure";
import { ReservationCalendar } from "@/components/dashboard/reservations/ReservationCalendar";

export default async function ReservationPage() {
    const [
        reservations,
        blockedSlots,
        reservationSettings,
        openingHours,
        zoneClosures,
    ] = await Promise.all([
        getReservations(),
        getBlockedSlots(),
        getReservationSettings(),
        getOpeningHours(),
        getZoneClosures(),
    ]);

    let zones: Awaited<ReturnType<typeof getZones>> = [];
    let tablesByZone: Record<
        string,
        Awaited<ReturnType<typeof getTablesByZone>>
    > = {};

    if (reservationSettings.floorPlanEnabled || reservationSettings.tableReservationEnabled) {
        zones = await getZones();
        const entries = await Promise.all(
            zones.map(
                async (z) => [z._id, await getTablesByZone(z._id)] as const
            )
        );
        tablesByZone = Object.fromEntries(entries);
    }

    return (
        <ReservationCalendar
            reservations={reservations}
            blockedSlots={blockedSlots}
            reservationSettings={reservationSettings}
            zones={zones}
            tablesByZone={tablesByZone}
            openingHours={openingHours}
            zoneClosures={zoneClosures}
        />
    );
}
