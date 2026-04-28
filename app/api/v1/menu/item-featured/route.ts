// app/api/v1/menu/featured/route.ts
import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import Menu from "@/models/menu.schema";
import "@/models/label.schema";
import "@/models/allergene.schema";

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    try {
        await connectDB();

        const item = await Menu.findOne({
            etablissementId: etablissement._id,
            isFeatured: true,
            isPublished: true,
        })
            .populate({ path: "publicData.labels", model: "Label" })
            .populate({ path: "publicData.allergenes", model: "Allergene" })
            .lean();

        if (!item) {
            return Response.json(null);
        }

        return Response.json({
            ...item.publicData,
            _id: item._id.toString(),
            isAvailable: item.isAvailable,
        });
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
