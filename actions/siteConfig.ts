"use server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import SiteConfig, { ISiteConfig } from "@/models/siteConfig.schema";
import { revalidatePath } from "next/cache";
import { revalidateSite } from "./revalidate";

async function getEtablissementId(): Promise<string | null> {
    const session = await auth();
    if (!session?.user) return null;
    return (session.user as any).etablissementId ?? null;
}

export async function createSiteConfig(data: ISiteConfig) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        await SiteConfig.updateMany({ etablissementId }, { isActive: false });

        const { _id, ...rest } = data;
        const newConfig = new SiteConfig({
            ...rest,
            etablissementId,
            isActive: true,
            versionName: data.versionName,
        });

        await newConfig.save();

        revalidatePath("/mon-site");
        await revalidateSite("site-config");
        return { success: true, message: "Nouvelle version enregistrée !" };
    } catch (error) {
        return { success: false, error: "Erreur de sauvegarde" };
    }
}

export async function updateSiteConfig(id: string, data: any) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        await SiteConfig.findOneAndUpdate({ _id: id, etablissementId }, data, {
            upsert: true,
        });

        revalidatePath("/mon-site");
        await revalidateSite("site-config");

        return { success: true, message: "Configuration enregistrée !" };
    } catch (error) {
        console.error("Erreur lors de la sauvegarde du site:", error);
        return { success: false, message: "Erreur lors de la sauvegarde." };
    }
}

export async function activateSiteConfig(id: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        await SiteConfig.updateMany({ etablissementId }, { isActive: false });

        const updated = await SiteConfig.findOneAndUpdate(
            { _id: id, etablissementId },
            { isActive: true }
        );

        if (!updated) {
            return { success: false, error: "Configuration introuvable." };
        }

        revalidatePath("/");
        await revalidateSite("site-config");
        return { success: true };
    } catch (error) {
        console.error("Erreur lors de l'activation de la config : ", error);
        return { success: false };
    }
}

export async function deleteSiteConfig(id: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false, error: "Non autorisé." };

    try {
        await connectDB();

        const toDelete = await SiteConfig.findOne({ _id: id, etablissementId });
        if (!toDelete) return { success: false };

        const allConfigs = await SiteConfig.find({ etablissementId });

        if (allConfigs.length === 1) {
            return {
                success: false,
                message: "Impossible de supprimer la seule version disponible.",
            };
        }

        await SiteConfig.deleteOne({ _id: id, etablissementId });

        if (toDelete.isActive) {
            const latest = await SiteConfig.findOne({ etablissementId }).sort({
                createdAt: -1,
            });
            if (latest) {
                await SiteConfig.findByIdAndUpdate(latest._id, {
                    isActive: true,
                });
            }
        }

        revalidatePath("/");
        return { success: true };
    } catch (error) {
        console.error("Erreur lors de la suppression de la config : ", error);
        return { success: false };
    }
}

export async function getSiteConfig() {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return null;

    try {
        await connectDB();

        const rawData =
            (await SiteConfig.findOne({ etablissementId, isActive: true })
                .sort({ createdAt: -1 })
                .lean()) ??
            (await SiteConfig.findOne({ etablissementId })
                .sort({ createdAt: -1 })
                .lean());

        if (!rawData) return null;

        return JSON.parse(JSON.stringify(rawData));
    } catch (error) {
        console.error("Erreur lors de la récupération de site config: ", error);
        return null;
    }
}

export async function getAllSiteConfigs() {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return [];

    try {
        await connectDB();
        const configs = await SiteConfig.find({ etablissementId })
            .sort({ createdAt: -1 })
            .lean();

        return JSON.parse(JSON.stringify(configs));
    } catch (error) {
        return [];
    }
}
