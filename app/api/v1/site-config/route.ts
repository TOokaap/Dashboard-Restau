import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import SiteConfig from "@/models/siteConfig.schema";

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    try {
        await connectDB();

        const config =
            (await SiteConfig.findOne({
                etablissementId: etablissement._id,
                isActive: true,
            })
                .sort({ createdAt: -1 })
                .lean()) ??
            (await SiteConfig.findOne({ etablissementId: etablissement._id })
                .sort({ createdAt: -1 })
                .lean());

        if (!config) {
            return Response.json(null);
        }

        return Response.json(config);
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
