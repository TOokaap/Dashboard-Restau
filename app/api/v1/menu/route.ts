// app/api/v1/menu/route.ts
import { type NextRequest } from "next/server";
import { validateApiKey } from "@/lib/api-auth";
import connectDB from "@/lib/mongodb";
import Menu from "@/models/menu.schema";
import Category from "@/models/category.schema";
import "@/models/allergene.schema"; // enregistrement Mongoose
import { Label } from "@/models/label.schema";

export async function GET(request: NextRequest) {
    const etablissement = await validateApiKey(request);
    if (!etablissement) {
        return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const categorySlug = searchParams.get("category") ?? undefined;
    const subCategorySlug = searchParams.get("subCategory") ?? undefined;
    const searchText = searchParams.get("search") ?? "";

    try {
        await connectDB();

        const etablissementId = etablissement._id;
        const query: any = { etablissementId, isPublished: true };

        if (subCategorySlug && subCategorySlug !== "all") {
            const subCategory = await Category.findOne({
                etablissementId,
                slug: subCategorySlug,
            }).select("_id");

            if (subCategory) {
                query.category = subCategory._id;
            }
        } else if (categorySlug && categorySlug !== "all") {
            const parentCategory = await Category.findOne({
                etablissementId,
                slug: categorySlug,
            }).select("_id");

            if (!parentCategory) {
                return Response.json([]);
            }

            const childCategories = await Category.find({
                etablissementId,
                parent: parentCategory._id,
            }).select("_id");

            query.category = {
                $in: [parentCategory._id, ...childCategories.map((c) => c._id)],
            };
        }

        if (searchText) {
            const matchingLabels = await Label.find({
                etablissementId,
                label: { $regex: searchText, $options: "i" },
            }).select("_id");

            query.$or = [
                { title: { $regex: searchText, $options: "i" } },
                { description: { $regex: searchText, $options: "i" } },
                { labels: { $in: matchingLabels.map((l) => l._id) } },
            ];
        }

        const items = await Menu.find(query)
            .populate([
                { path: "publicData.labels", model: "Label" },
                { path: "publicData.allergenes", model: "Allergene" },
                { path: "category" },
            ])
            .sort({ order: 1 })
            .lean();

        const data = items.map((item: any) => ({
            _id: item._id.toString(),
            title: item.publicData.title,
            description: item.publicData.description,
            price: item.publicData.price ?? 0,
            urlPhoto: item.publicData.urlPhoto,
            isAvailable: item.publicData.isAvailable ?? item.isAvailable,
            labels: item.publicData.labels ?? [],
            allergenes: item.publicData.allergenes ?? [],
            category: item.category,
        }));

        return Response.json(data);
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Erreur serveur" }, { status: 500 });
    }
}
