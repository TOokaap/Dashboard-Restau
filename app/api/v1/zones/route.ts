import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import Zone from "@/models/zone.schema";

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    try {
        await connectDB();
        const zones = await Zone.find({
            etablissementId: etablissement._id,
            isActive: true,
        })
            .sort({ order: 1 })
            .lean();

        return Response.json(
            zones.map((z) => ({
                _id: z._id.toString(),
                name: z.name,
                gridCols: z.gridCols,
                gridRows: z.gridRows,
                order: z.order,
                isActive: z.isActive,
            }))
        );
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
