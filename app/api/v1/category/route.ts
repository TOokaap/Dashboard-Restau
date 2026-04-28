// app/api/v1/categories/route.ts
import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import Category from "@/models/category.schema";

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    try {
        await connectDB();

        const allCategories = await Category.find({
            etablissementId: etablissement._id,
            isActive: true,
        })
            .sort({ order: 1, name: 1 })
            .lean();

        const parents = allCategories.filter((cat: any) => !cat.parent);

        const categoryTree = parents.map((parent: any) => ({
            ...parent,
            _id: parent._id.toString(),
            children: allCategories
                .filter(
                    (cat: any) =>
                        cat.parent?.toString() === parent._id.toString()
                )
                .map((child: any) => ({
                    ...child,
                    _id: child._id.toString(),
                    parent: child.parent.toString(),
                })),
        }));

        return Response.json(categoryTree);
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
