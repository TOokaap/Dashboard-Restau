import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import OpeningHours from "@/models/openingHours.schema";

const DEFAULT_HOURS = [1, 2, 3, 4, 5, 6, 0].map((day) => ({
    dayOfWeek: day,
    isClosed: day === 0,
    openingRanges: [{ from: "08:00", to: "19:00" }],
    bookableSlots: [],
}));

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    try {
        await connectDB();
        const hours = await OpeningHours.find({
            etablissementId: etablissement._id,
        }).lean();

        if (hours.length === 0) return Response.json(DEFAULT_HOURS);

        const result = DEFAULT_HOURS.map((defaultDay) => {
            const saved = hours.find((h) => h.dayOfWeek === defaultDay.dayOfWeek);
            if (!saved) return defaultDay;
            const openingRanges =
                saved.openingRanges?.length > 0
                    ? saved.openingRanges
                    : [{ from: saved.openFrom ?? "08:00", to: saved.openTo ?? "19:00" }];
            return {
                dayOfWeek: saved.dayOfWeek,
                isClosed: saved.isClosed,
                openingRanges,
                bookableSlots: saved.bookableSlots ?? [],
            };
        });

        return Response.json(result);
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
