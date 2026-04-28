import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import ZoneClosure from "@/models/zoneClosure.schema";

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    try {
        await connectDB();
        const closures = await ZoneClosure.find({
            etablissementId: etablissement._id,
        }).lean();

        return Response.json(
            closures.map((c) => ({
                _id: c._id.toString(),
                zoneId: c.zoneId ? c.zoneId.toString() : null,
                date: c.date.toISOString(),
                slotRanges: c.slotRanges,
                reason: c.reason ?? null,
            }))
        );
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
