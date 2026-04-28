// app/api/v1/photos/route.ts
import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import Photo from "@/models/photo.schema";

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    try {
        await connectDB();

        const query: any = {
            etablissementId: etablissement._id,
            status: "published",
        };

        const photos = await Photo.find(query).sort({ createdAt: -1 }).lean();

        return Response.json(photos);
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
