// app/api/v1/news/[slug]/route.ts
import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import News from "@/models/news.schema";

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

        const news = await News.findOne({
            etablissementId: etablissement._id,
            slug,
            status: "published",
        }).lean();

        if (!news) {
            return Response.json(null, { status: 404 });
        }

        return Response.json(news);
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
