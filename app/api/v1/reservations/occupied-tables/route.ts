// app/api/v1/reservations/occupied-tables/route.ts
import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import Reservation from "@/models/reservation.schema";

function timeToMinutes(time: string): number {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
}

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const time = searchParams.get("time");
    const duration = parseInt(searchParams.get("duration") ?? "90", 10);

    if (!date || !time) {
        return Response.json(
            { error: "Paramètres date et time requis" },
            { status: 400 }
        );
    }

    try {
        await connectDB();

        const start = new Date(date);
        start.setHours(0, 0, 0, 0);
        const end = new Date(date);
        end.setHours(23, 59, 59, 999);

        const reservations = await Reservation.find({
            etablissementId: etablissement._id,
            date: { $gte: start, $lte: end },
            tableIds: { $not: { $size: 0 } },
            status: { $in: ["pending_confirm", "confirmed"] },
        })
            .select("tableIds time")
            .lean();

        const queryMin = timeToMinutes(time);

        const occupiedIds = [
            ...new Set(
                reservations
                    .filter((r) => {
                        const resMin = timeToMinutes(r.time);
                        return (
                            resMin <= queryMin && queryMin < resMin + duration
                        );
                    })
                    .flatMap(
                        (r) => r.tableIds?.map((id: any) => id.toString()) ?? []
                    )
            ),
        ];

        return Response.json(occupiedIds);
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
