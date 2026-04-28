import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import BlockedSlot from "@/models/blockedSlot.schema";

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    try {
        await connectDB();
        const slots = await BlockedSlot.find({
            etablissementId: etablissement._id,
        }).lean();

        return Response.json(
            slots.map((s) => ({
                _id: s._id.toString(),
                type: s.type,
                date: s.date.toISOString(),
                time: s.time ?? null,
                timeFrom: s.timeFrom ?? null,
                timeTo: s.timeTo ?? null,
                reason: s.reason ?? null,
                blockType: s.blockType ?? "full",
            }))
        );
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
