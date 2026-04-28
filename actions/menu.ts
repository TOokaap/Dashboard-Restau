"use server";

import { auth } from "@/auth";
import "@/models/allergene.schema";
import connectDB from "@/lib/mongodb";

import { menuSchema, menuState } from "@/lib/validations/menuValidation";
import Category from "@/models/category.schema";
import { Label } from "@/models/label.schema";
import Menu from "@/models/menu.schema";
import { revalidatePath } from "next/cache";
import { revalidateSite } from "./revalidate";

async function getEtablissementId(): Promise<string | null> {
    const session = await auth();
    if (!session?.user) return null;
    return (session.user as any).etablissementId ?? null;
}

export async function getMenu(
    categorySlug?: string,
    subCategorySlug?: string,
    isPreview: boolean = false,
    searchText: string = ""
) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return [];

    try {
        await connectDB();

        let query: any = { etablissementId };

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

            if (parentCategory) {
                const childCategories = await Category.find({
                    etablissementId,
                    parent: parentCategory._id,
                }).select("_id");
                const categoryIds = [
                    parentCategory._id,
                    ...childCategories.map((c) => c._id),
                ];
                query.category = { $in: categoryIds };
            } else {
                return [];
            }
        }

        if (searchText) {
            const matchingLabels = await Label.find({
                etablissementId,
                label: { $regex: searchText, $options: "i" },
            }).select("_id");

            const labelIds = matchingLabels.map((l) => l._id);

            query.$or = [
                { title: { $regex: searchText, $options: "i" } },
                { description: { $regex: searchText, $options: "i" } },
                { labels: { $in: labelIds } },
            ];
        }

        const populateFields = isPreview
            ? [{ path: "labels" }, { path: "allergenes" }, { path: "category" }]
            : [
                  { path: "publicData.labels", model: "Label" },
                  { path: "publicData.allergenes", model: "Allergene" },
                  { path: "category" },
              ];

        const items = await Menu.find(query)
            .populate(populateFields)
            .sort({ order: 1 })
            .lean();

        const processedItems = items.map((item: any) => {
            if (!isPreview && item.isPublished && item.publicData) {
                return {
                    ...item,
                    title: item.publicData.title ?? item.title,
                    price: item.publicData.price ?? item.price ?? 0,
                    description:
                        item.publicData.description ?? item.description,
                    allergenes:
                        item.publicData.allergenes || item.allergenes || [],
                    labels: item.publicData.labels || item.labels || [],
                    urlPhoto: item.publicData.urlPhoto ?? item.urlPhoto,
                    _id: item._id.toString(),
                };
            }
            return {
                ...item,
                price: item.price ?? 0,
                _id: item._id.toString(),
            };
        });

        const finalItems = isPreview
            ? processedItems
            : processedItems.filter((i: any) => i.isPublished);

        return JSON.parse(JSON.stringify(finalItems));
    } catch (error) {
        console.error(error);
        return [];
    }
}

export async function getMenuAdmin(isPreview: boolean = false) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return [];

    await connectDB();

    const populateFields = isPreview
        ? [{ path: "labels" }, { path: "allergenes" }, { path: "category" }]
        : [
              { path: "publicData.labels", model: "Label" },
              { path: "publicData.allergenes", model: "Allergene" },
              { path: "category" },
          ];

    const items = await Menu.find({ etablissementId })
        .populate(populateFields)
        .sort({ order: 1 })
        .lean();

    return JSON.parse(JSON.stringify(items));
}

export async function createMenuItem(prevState: menuState, formData: FormData) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    const rawData = {
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        category: formData.get("category") as string,
        price: formData.get("price") as string,
        isAvailable: formData.get("isAvailable") === "on",
        urlPhoto: formData.get("urlPhoto") as string,
    };

    const validatedFields = menuSchema.safeParse(rawData);

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: "Formulaire invalide.",
            inputs: rawData,
            success: false,
        };
    }

    const { name, description, category, price, isAvailable, urlPhoto } =
        validatedFields.data;

    try {
        await connectDB();

        await Menu.create({
            etablissementId,
            category,
            title: name,
            description,
            price,
            isAvailable,
            isPublished: false,
            hasPendingChanges: true,
            urlPhoto,
        });

        revalidatePath("/menu");
        return { success: true };
    } catch (error) {
        console.error(error);
        return { success: false, error: "Erreur lors de la création" };
    }
}

export async function updateMenuItem(
    id: string,
    prevState: menuState,
    formData: FormData
) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    const rawData = {
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        category: formData.get("category") as string,
        price: formData.get("price") as string,
        isAvailable: formData.get("isAvailable") === "on",
        urlPhoto: formData.get("urlPhoto") as string,
    };

    const validatedFields = menuSchema.safeParse(rawData);

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: "Formulaire invalide.",
            inputs: rawData,
            success: false,
        };
    }

    const { name, description, category, price, isAvailable, urlPhoto } =
        validatedFields.data;

    try {
        await connectDB();

        const updatedItem = await Menu.findOneAndUpdate(
            { _id: id, etablissementId },
            {
                category,
                title: name,
                description,
                price,
                isAvailable,
                hasPendingChanges: true,
                urlPhoto,
            }
        );

        if (!updatedItem) {
            return { success: false, message: "Élément non trouvé." };
        }

        revalidatePath("/menu");

        return { success: true };
    } catch (error) {
        console.error(error);
        return { success: false, error: "Erreur lors de la modification" };
    }
}

export async function deleteMenuBarista(id: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        await Menu.findOneAndDelete({ _id: id, etablissementId });

        revalidatePath("/menu");

        return { success: true };
    } catch (error) {
        console.error("Erreur de suppression", error);
        return { success: false, error: "Erreur lors de la suppression" };
    }
}

export async function updateAvailability(id: string, isAvailable: boolean) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        const updatedItem = await Menu.findOneAndUpdate(
            { _id: id, etablissementId },
            {
                $set: {
                    isAvailable,
                    "publicData.isAvailable": isAvailable,
                },
            }
        );

        if (!updatedItem) {
            return { success: false, error: "Article introuvable" };
        }

        revalidatePath("/menu");
        await revalidateSite("menu", "/menu");
        return { success: true };
    } catch (error) {
        console.error("Erreur updateAvailability:", error);
        return { success: false, error: "Erreur serveur" };
    }
}

export async function updateIsPublished(
    id: string,
    status: "draft" | "published"
) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        const item = await Menu.findOne({ _id: id, etablissementId });

        if (!item) {
            return { success: false, error: "Article introuvable" };
        }

        if (status === "published") {
            const cleanLabels = item.labels?.map((l: any) => l._id || l) || [];
            const cleanAllergenes =
                item.allergenes?.map((a: any) => a._id || a) || [];

            item.publicData = {
                title: item.title,
                price: item.price,
                description: item.description,
                allergenes: cleanAllergenes,
                labels: cleanLabels,
                isAvailable: item.isAvailable,
                urlPhoto: item.urlPhoto,
            };
            item.isPublished = true;
            item.hasPendingChanges = false;
        } else {
            item.isPublished = false;
            item.hasPendingChanges = true;
        }

        item.markModified("publicData");
        await item.save();

        revalidatePath("/menu");
        await revalidateSite("menu", "/menu");

        return { success: true };
    } catch (error) {
        console.error("Erreur updateIsPublished:", error);
        return { success: false, error: "Erreur serveur" };
    }
}

export async function publishAllItems() {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        const items = await Menu.find({
            etablissementId,
            $or: [{ isPublished: false }, { hasPendingChanges: true }],
        });

        if (items.length === 0) {
            return { success: true, message: "Tout est déjà à jour." };
        }

        const bulkOperations = items.map((item) => ({
            updateOne: {
                filter: { _id: item._id },
                update: {
                    $set: {
                        publicData: {
                            title: item.title,
                            price: item.price,
                            description: item.description,
                            allergenes: item.allergenes,
                            labels: item.labels,
                            urlPhoto: item.urlPhoto,
                            isAvailable: item.isAvailable,
                        },
                        isPublished: true,
                        hasPendingChanges: false,
                    },
                },
            },
        }));

        await Menu.bulkWrite(bulkOperations);

        revalidatePath("/menu");
        await revalidateSite("menu", "/menu");

        return {
            success: true,
            message: `${items.length} article(s) publié(s) avec succès.`,
        };
    } catch (error) {
        console.error("Erreur publication globale:", error);
        return {
            success: false,
            error: "Erreur lors de la publication générale.",
        };
    }
}

export async function getItemFeatured(isPreview: boolean = false) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return null;

    try {
        await connectDB();

        const item = await Menu.findOne({ etablissementId, isFeatured: true })
            .populate({ path: "publicData.labels", model: "Label" })
            .populate({ path: "publicData.allergenes", model: "Allergene" })
            .lean();

        if (!item) return null;

        return JSON.parse(
            JSON.stringify({
                ...item.publicData,
                isAvailable: item.isAvailable,
                urlPhoto: isPreview
                    ? item.urlPhoto
                    : item.publicData?.urlPhoto ?? item.urlPhoto,
                _id: item._id,
            })
        );
    } catch (error) {
        console.error(error);
        return null;
    }
}

export async function toggleFeatured(id: string, value: boolean) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        if (value) {
            await Menu.updateMany(
                { etablissementId, isFeatured: true },
                { isFeatured: false }
            );
        }

        await Menu.findOneAndUpdate(
            { _id: id, etablissementId },
            { isFeatured: value }
        );
        revalidatePath("/menu");
        await revalidateSite("menu", "/menu");
    } catch (error) {
        console.error("Erreur lors de l'ajout de la suggestion :", error);
    }
}

export async function updateMenuOrder(itemIds: string[]) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return;

    await connectDB();
    const operations = itemIds.map((id, index) => ({
        updateOne: {
            filter: { _id: id, etablissementId },
            update: { $set: { order: index } },
        },
    }));
    await Menu.bulkWrite(operations);
    await revalidateSite("menu", "/menu");
    revalidatePath("/menu");
}
