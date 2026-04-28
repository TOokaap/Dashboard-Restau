// app/api/v1/events/[slug]/route.ts
import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import Event from "@/models/events.schema";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ slug: string }> }
) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { slug } = await params;

    try {
        await connectDB();

        const event = await Event.findOne({
            etablissementId: etablissement._id,
            slug,
            status: { $ne: "draft" },
        }).lean();

        if (!event) {
            return Response.json(null, { status: 404 });
        }

        return Response.json(event);
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
