"use server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import { Label } from "@/models/label.schema";
import Menu from "@/models/menu.schema";
import { revalidatePath } from "next/cache";

async function getEtablissementId(): Promise<string | null> {
    const session = await auth();
    if (!session?.user) return null;
    return (session.user as any).etablissementId ?? null;
}

function generateSlug(text: string): string {
    return text
        .toString()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^\w-]+/g, "")
        .replace(/--+/g, "-");
}

export async function createLabel(
    itemId: string,
    name: string,
    category: string
) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        const slug = generateSlug(name);

        let label = await Label.findOne({ etablissementId, slug });

        if (!label) {
            label = await Label.create({
                etablissementId,
                label: name.trim(),
                slug,
                category,
                color: "#64748b",
            });
        }

        const cleanLabel = JSON.parse(JSON.stringify(label));

        revalidatePath("/admin/menu");
        return { success: true, cleanLabel };
    } catch (error: any) {
        console.error("Erreur création label:", error);
        return {
            success: false,
            error:
                error.code === 11000
                    ? "Ce label existe déjà"
                    : "Erreur serveur",
        };
    }
}

export async function getLabels() {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, labels: [] };

    try {
        await connectDB();

        const allLabels = await Label.find({ etablissementId })
            .sort({ label: 1 })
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
                .map((l) => ({
                    ...l,
                    _id: l._id.toString(),
                    etablissementId: l.etablissementId.toString(),
                })),
        }));

        return { success: true, labels };
    } catch (error) {
        console.error("Erreur getLabels:", error);
        return { success: false, labels: [] };
    }
}

export async function getLabelsPublic(etablissementId: string) {
    try {
        await connectDB();

        const allLabels = await Label.find({
            etablissementId,
            isFilterable: true,
        })
            .sort({ label: 1 })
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
                .map((l) => ({
                    ...l,
                    _id: l._id.toString(),
                    etablissementId: l.etablissementId.toString(),
                })),
        }));

        return { success: true, labels };
    } catch (error) {
        console.error("Erreur getLabelsPublic:", error);
        return { success: false, labels: [] };
    }
}

export async function addLabel(id: string, value: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        const updatedItem = await Menu.findOneAndUpdate(
            { _id: id, etablissementId },
            {
                $addToSet: { labels: value },
                $set: { hasPendingChanges: true },
            }
        );

        if (!updatedItem) {
            return { success: false, error: "Article introuvable" };
        }

        revalidatePath("/admin/menu");
        return { success: true };
    } catch (error) {
        console.error("Erreur de modification", error);
        return { success: false, error: "Erreur lors de l'ajout du label" };
    }
}

export async function removeLabel(id: string, value: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();
        await Menu.findOneAndUpdate(
            { _id: id, etablissementId },
            { $pull: { labels: value }, $set: { hasPendingChanges: true } }
        );
        revalidatePath("/admin/menu");
        return { success: true };
    } catch (error) {
        return { success: false };
    }
}

export async function deleteLabel(id: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, message: "Non autorisé" };

    try {
        await connectDB();

        const labelToDelete = await Label.findOne({ _id: id, etablissementId });
        if (!labelToDelete) {
            return { success: false, error: "Label non trouvé" };
        }

        await Label.findOneAndDelete({ _id: id, etablissementId });
        await Menu.updateMany(
            { etablissementId, labels: id },
            { $pull: { labels: id } }
        );

        revalidatePath("/");
        revalidatePath("/admin/menu");

        return { success: true };
    } catch (error) {
        console.error("Erreur deleteLabel:", error);
        return {
            success: false,
            message: "Erreur lors de la suppression du label.",
        };
    }
}

export async function toggleLabelFilterable(id: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, message: "Non autorisé" };

    try {
        await connectDB();

        const label = await Label.findOne({ _id: id, etablissementId });
        if (!label) {
            return { success: false, error: "Label introuvable" };
        }

        const newStatus = !label.isFilterable;

        await Label.findOneAndUpdate(
            { _id: id, etablissementId },
            { $set: { isFilterable: newStatus } }
        );

        revalidatePath("/admin/menu");
        revalidatePath("/menu");

        return { success: true, isFilterable: newStatus };
    } catch (error) {
        console.error("Erreur toggleLabelFilterable:", error);
        return { success: false, error: "Erreur lors de la modification" };
    }
}
