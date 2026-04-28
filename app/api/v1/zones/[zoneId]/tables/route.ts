import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import Table from "@/models/table.schema";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ zoneId: string }> }
) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { zoneId } = await params;

    try {
        await connectDB();
        const tables = await Table.find({
            etablissementId: etablissement._id,
            zoneId,
            isActive: true,
        }).lean();

        return Response.json(
            tables.map((t) => ({
                _id: t._id.toString(),
                name: t.name,
                shape: t.shape,
                minCapacity: t.minCapacity,
                maxCapacity: t.maxCapacity,
                col: t.col,
                row: t.row,
                colSpan: t.colSpan,
                rowSpan: t.rowSpan,
                zoneId: t.zoneId.toString(),
                isActive: t.isActive,
            }))
        );
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
