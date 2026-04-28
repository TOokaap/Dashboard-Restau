"use server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Category from "@/models/category.schema";
import Menu from "@/models/menu.schema";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "./revalidate";

async function getEtablissementId(): Promise<string | null> {
    const session = await auth();
    if (!session?.user) return null;
    return (session.user as any).etablissementId ?? null;
}

export async function getCategories(onlyActive = false) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId)
        return { success: false, data: [], message: "Non autorisé." };

    try {
        await connectDB();

        const filter: any = { etablissementId };
        if (onlyActive) filter.isActive = true;

        const allCategories = await Category.find(filter)
            .sort({ order: 1, name: 1 })
            .lean();

        const parents = allCategories.filter((cat: any) => !cat.parent);

        const categoryTree = parents.map((parent: any) => ({
            ...parent,
            _id: parent._id.toString(),
            etablissementId: parent.etablissementId.toString(),
            children: allCategories
                .filter(
                    (cat: any) =>
                        cat.parent?.toString() === parent._id.toString()
                )
                .map((child: any) => ({
                    ...child,
                    _id: child._id.toString(),
                    etablissementId: child.etablissementId.toString(),
                    parent: child.parent.toString(),
                })),
        }));

        return { success: true, categoryTree };
    } catch (error) {
        console.error("Erreur getCategories:", error);
        return {
            success: false,
            data: [],
            message: "Erreur lors de la récupération",
        };
    }
}

export async function createCategory(formData: FormData) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, message: "Non autorisé" };

    try {
        await connectDB();

        const name = formData.get("name") as string;
        const description = formData.get("description") as string;
        const parentId = formData.get("parentId") as string;
        const isFormula = formData.get("isFormula") === "true";
        const price = isFormula ? (formData.get("price") as string) : null;

        let slug = name
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^\w\s-]/g, "")
            .replace(/\s+/g, "-");

        const isExisting = await Category.findOne({ etablissementId, slug });

        if (isExisting) {
            slug = `${slug}-${Date.now()}`;
        }

        const categoryData = {
            etablissementId,
            name,
            description,
            slug,
            parent: parentId && parentId !== "null" ? parentId : null,
            order: 0,
            isActive: true,
            isFormula,
            price,
        };

        await Category.create(categoryData);

        revalidatePath("/categories");
        revalidatePath("/menu");
        await revalidateSite("menu");

        return { success: true, message: "Catégorie créée avec succès" };
    } catch (error: any) {
        console.error("Erreur createCategory:", error);
        return { success: false, message: "Erreur lors de la création." };
    }
}

export async function deleteCategory(categoryId: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, message: "Non autorisé" };

    try {
        await connectDB();

        const subCategories = await Category.find({
            etablissementId,
            parent: categoryId,
        });
        const subCategoryIds = subCategories.map((cat) => cat._id);

        const allCategoryIds = [categoryId, ...subCategoryIds];

        await Menu.deleteMany({
            etablissementId,
            category: { $in: allCategoryIds },
        });

        await Category.deleteMany({
            etablissementId,
            parent: categoryId,
        });

        await Category.findOneAndDelete({ _id: categoryId, etablissementId });

        revalidatePath("/categories");
        revalidatePath("/menu");
        await revalidateSite("menu");

        return {
            success: true,
            message: "Catégorie et tout son contenu supprimés avec succès.",
        };
    } catch (error) {
        console.error("Erreur deleteCategory Cascade:", error);
        return {
            success: false,
            message: "Erreur lors de la suppression.",
        };
    }
}

export async function updateCategory(id: string, formData: FormData) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, message: "Non autorisé" };

    try {
        await connectDB();

        const name = formData.get("name") as string;
        const description = formData.get("description") as string;
        const parentId = formData.get("parentId") as string;
        const isActive = formData.get("isActive") === "on";
        const isFormula = formData.get("isFormula") === "true";
        const price = isFormula ? (formData.get("price") as string) : null;

        const slug = name
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^\w\s-]/g, "")
            .replace(/\s+/g, "-");

        await Category.findOneAndUpdate(
            { _id: id, etablissementId },
            {
                name,
                description,
                slug,
                parent: parentId === "null" ? null : parentId,
                isActive,
                price,
            }
        );

        revalidatePath("/categories");
        revalidatePath("/menu");
        await revalidateSite("menu");

        return { success: true, message: "Catégorie mise à jour", slug };
    } catch (error) {
        return {
            success: false,
            message: "Erreur lors de la mise à jour",
        };
    }
}

export async function updateCategoriesOrder(categoryIds: string[]) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, message: "Non autorisé." };

    try {
        await connectDB();

        const operations = categoryIds.map((id, index) => ({
            updateOne: {
                filter: { _id: id, etablissementId },
                update: { $set: { order: index } },
            },
        }));

        await Category.bulkWrite(operations);

        revalidatePath("/menu");
        await revalidateSite("menu");

        return { success: true, message: "Ordre sauvegardé" };
    } catch (error) {
        console.error("Erreur tri catégories:", error);
        return {
            success: false,
            message: "Erreur lors de la sauvegarde de l'ordre",
        };
    }
}
