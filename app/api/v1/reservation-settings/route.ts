import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import ReservationSettings from "@/models/reservationSettings.schema";

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    try {
        await connectDB();
        const settings = await ReservationSettings.findOne({
            etablissementId: etablissement._id,
        }).lean();

        if (!settings) {
            return Response.json({
                slotInterval: 30,
                maxCoversPerSlot: 20,
                minNoticeHours: 2,
                maxAdvanceDays: 30,
                maxGuestsPerBooking: 8,
                floorPlanEnabled: false,
                tableReservationEnabled: false,
                tableDuration: 90,
            });
        }

        return Response.json({
            slotInterval: settings.slotInterval,
            maxCoversPerSlot: settings.maxCoversPerSlot,
            minNoticeHours: settings.minNoticeHours,
            maxAdvanceDays: settings.maxAdvanceDays,
            maxGuestsPerBooking: settings.maxGuestsPerBooking,
            floorPlanEnabled: settings.floorPlanEnabled ?? false,
            tableReservationEnabled: settings.tableReservationEnabled ?? false,
            tableDuration: settings.tableDuration ?? 90,
        });
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
