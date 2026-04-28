// app/api/v1/news/route.ts
import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import News from "@/models/news.schema";

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? undefined;

    try {
        await connectDB();

        const query: any = {
            etablissementId: etablissement._id,
            status: "published",
        };
        if (status && status !== "all") query.status = status;

        const news = await News.find(query).sort({ createdAt: -1 }).lean();

        return Response.json(news);
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
