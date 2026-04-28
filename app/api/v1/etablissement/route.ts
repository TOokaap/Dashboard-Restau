import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    console.log(etablissement);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    return Response.json({
        _id: etablissement._id.toString(),
        name: etablissement.name,
        address: etablissement.address,
        phone: etablissement.phone,
        email: etablissement.email,
        description: etablissement.description ?? null,
        mapEmbedUrl: etablissement.mapEmbedUrl ?? null,
        socialLinks: {
            instagram: etablissement.socialLinks?.instagram ?? null,
            facebook: etablissement.socialLinks?.facebook ?? null,
            tiktok: etablissement.socialLinks?.tiktok ?? null,
            tripadvisor: etablissement.socialLinks?.tripadvisor ?? null,
        },
        features: etablissement.features ?? {
            menu: true,
            events: true,
            news: true,
            gallery: true,
            reservations: true,
        },
    });
}
