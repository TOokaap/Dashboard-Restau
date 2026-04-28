// app/api/v1/labels/route.ts
import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import { Label } from "@/models/label.schema";

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    try {
        await connectDB();

        const allLabels = await Label.find({
            etablissementId: etablissement._id,
        })
            .sort({ name: 1 })
            .lean();

        const categories: Record<string, string> = {
            diet: "Régimes alimentaires",
            quality: "Labels de qualité",
            marketing: "Marketing & Promo",
        };

        const labels = Object.entries(categories).map(([key, label]) => ({
            category: key as "diet" | "quality" | "marketing",
            label,
            items: allLabels
                .filter((l) => l.category === key)
                .map((l) => ({ ...l, _id: l._id.toString() })),
        }));

        return Response.json(labels);
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
