// app/api/v1/reservations/covers/route.ts
import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import Reservation from "@/models/reservation.schema";

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");

    if (!date) {
        return Response.json(
            { error: "Paramètre date requis" },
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
            status: { $in: ["pending_confirm", "confirmed"] },
        }).lean();

        const covers: Record<string, number> = {};
        for (const r of reservations) {
            covers[r.time] = (covers[r.time] ?? 0) + r.guests;
        }

        return Response.json(covers);
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
