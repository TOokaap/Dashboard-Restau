import { IReservationAdmin } from "@/actions/reservation";

export function toCalendarEvent(r: IReservationAdmin) {
    const [hours, minutes] = r.time.split(":").map(Number);
    const start = new Date(r.date);
    start.setHours(hours, minutes, 0, 0);
    const end = new Date(start);
    end.setHours(hours + 1, minutes, 0, 0);
    return {
        id: r._id,
        title: `${r.firstName} ${r.lastName} (${r.guests}p)`,
        start,
        end,
        resource: r,
    };
}
