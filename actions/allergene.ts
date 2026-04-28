"use server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Allergene from "@/models/allergene.schema";
import Menu from "@/models/menu.schema";
import { revalidatePath } from "next/cache";

async function getEtablissementId(): Promise<string | null> {
    const session = await auth();
    if (!session?.user) return null;
    return (session.user as any).etablissementId ?? null;
}

export async function getAllergenes() {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, allergenes: [] };

    try {
        await connectDB();
        const data = await Allergene.find({ etablissementId }).lean();

        const categoriesMap: Record<string, string> = {
            cereale: "Céréales & Graines",
            nutFruit: "Fruits à coques",
            originAnimal: "D'origine animale",
            divers: "Divers",
        };

        const allergenes = Object.keys(categoriesMap).map((cat) => ({
            label: categoriesMap[cat],
            category: cat,
            items: data
                .filter((a: any) => a.category === cat)
                .map((a: any) => ({
                    id: a._id.toString(),
                    label: a.label,
                })),
        }));

        return { success: true, allergenes };
    } catch (error) {
        console.error("Erreur getAllergenes:", error);
        return { success: false, allergenes: [] };
    }
}

export async function createAllergene(
    itemId: string,
    label: string,
    category: string
) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();
        let allergene = await Allergene.findOne({
            etablissementId,
            label: { $regex: new RegExp(`^${label}$`, "i") },
        });

        if (!allergene) {
            allergene = await Allergene.create({
                etablissementId,
                label,
                category,
            });
        }

        const cleanAllergene = JSON.parse(JSON.stringify(allergene));

        revalidatePath("/menu");
        return { success: true, cleanAllergene };
    } catch (error) {
        return { success: false, error: "Erreur lors de la création" };
    }
}

export async function addAllergene(id: string, value: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();
        const updatedItem = await Menu.findOneAndUpdate(
            { _id: id, etablissementId },
            {
                $addToSet: { allergenes: value },
                $set: { hasPendingChanges: true },
            }
        );

        if (!updatedItem) {
            return { success: false, error: "Article introuvable" };
        }

        revalidatePath("/menu");
        return { success: true };
    } catch (error) {
        console.error("Erreur de modification", error);
        return {
            success: false,
            error: "Erreur lors de l'ajout de l'allergène",
        };
    }
}

export async function removeAllergene(id: string, value: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();
        await Menu.findOneAndUpdate(
            { _id: id, etablissementId },
            { $pull: { allergenes: value }, $set: { hasPendingChanges: true } }
        );
        revalidatePath("/menu");
        return { success: true };
    } catch (error) {
        return { success: false };
    }
}

export async function deleteGlobalAllergene(id: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();
        const allergeneToDelete = await Allergene.findOne({
            _id: id,
            etablissementId,
        });
        if (!allergeneToDelete) {
            return { success: false, error: "Allergène non trouvé" };
        }

        await Allergene.deleteOne({ _id: id, etablissementId });

        await Menu.updateMany(
            { etablissementId, allergenes: id },
            { $pull: { allergenes: id } }
        );

        revalidatePath("/menu");

        return { success: true };
    } catch (error) {
        console.error("Erreur suppression globale:", error);
        return { success: false, error: "Erreur serveur" };
    }
}
