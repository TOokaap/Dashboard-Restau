// app/api/v1/events/route.ts
import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import Event from "@/models/events.schema";

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    try {
        await connectDB();

        const events = await Event.find({
            etablissementId: etablissement._id,
            status: { $ne: "draft" },
        })
            .sort({ date: 1, startTime: 1 })
            .lean();

        return Response.json(events);
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
