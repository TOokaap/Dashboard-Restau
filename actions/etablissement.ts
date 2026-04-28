"use server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Etablissement from "@/models/etablissement.schema";
import type { IFeatures } from "@/models/etablissement.schema";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { revalidateSite } from "./revalidate";
import { z } from "zod";
import { EtablissementSchema } from "@/lib/validations/etablissementValidation";

export interface EtablissementDTO {
    _id?: string;
    name: string;
    address: string;
    phone: string;
    email: string;
    description?: string;
    siteUrl?: string;
    mapEmbedUrl?: string;
    socialLinks: {
        instagram?: string;
        facebook?: string;
        tiktok?: string;
        tripadvisor?: string;
        thefork?: string;
    };
    features: IFeatures;
}

export async function getEtablissement(): Promise<EtablissementDTO | null> {
    const session = await auth();
    if (!session?.user) throw new Error("Non autorisé");

    const etablissementId = (session.user as any).etablissementId;

    try {
        await connectDB();
        const etablissement = await Etablissement.findById(
            etablissementId
        ).lean();
        if (!etablissement) return null;
        return {
            _id: etablissement._id.toString(),
            name: etablissement.name,
            address: etablissement.address,
            phone: etablissement.phone,
            email: etablissement.email,
            description: etablissement.description ?? undefined,
            siteUrl: etablissement.siteUrl ?? undefined,
            mapEmbedUrl: etablissement.mapEmbedUrl ?? undefined,
            socialLinks: {
                instagram: etablissement.socialLinks?.instagram ?? undefined,
                facebook: etablissement.socialLinks?.facebook ?? undefined,
                tiktok: etablissement.socialLinks?.tiktok ?? undefined,
                tripadvisor:
                    etablissement.socialLinks?.tripadvisor ?? undefined,
                thefork: etablissement.socialLinks?.thefork ?? undefined,
            },
            features: etablissement.features,
        };
    } catch (error) {
        console.error("Erreur récupération établissement:", error);
        return null;
    }
}

// ─── Superadmin helpers ───────────────────────────────────────────────────────

async function requireSuperadmin() {
    const session = await auth();
    const role = (session?.user as any)?.role;
    if (!session?.user || role !== "superadmin") {
        throw new Error("Non autorisé.");
    }
}

export async function getAllEtablissements(): Promise<
    { _id: string; name: string; features?: IFeatures }[]
> {
    await requireSuperadmin();
    await connectDB();
    const docs = await Etablissement.find({}).lean();
    return JSON.parse(JSON.stringify(docs));
}

export async function updateEtablissementFeatures(
    etablissementId: string,
    features: IFeatures
): Promise<{ success: boolean; error?: string }> {
    await requireSuperadmin();
    if (!mongoose.isValidObjectId(etablissementId)) {
        return { success: false, error: "ID invalide." };
    }
    try {
        await connectDB();
        await Etablissement.findByIdAndUpdate(etablissementId, { features });
        revalidatePath("/superadmin");
        await revalidateSite("etablissement", "/");
        return { success: true };
    } catch {
        return { success: false, error: "Erreur lors de la mise à jour." };
    }
}

export async function saveEtablissement(
    data: EtablissementDTO
): Promise<{ success: boolean; error?: string }> {
    const session = await auth();
    if (!session?.user) throw new Error("Non autorisé");

    const parsed = EtablissementSchema.safeParse(data);
    if (!parsed.success) {
        const message = parsed.error.issues[0]?.message ?? "Données invalides.";
        return { success: false, error: message };
    }

    const etablissementId = (session.user as any).etablissementId;

    try {
        await connectDB();
        await Etablissement.findByIdAndUpdate(
            etablissementId,
            { $set: parsed.data },
            { new: true }
        );

        await revalidateSite("etablissement", "/");
        return { success: true };
    } catch (error) {
        console.error("Erreur sauvegarde établissement:", error);
        return { success: false, error: "Une erreur est survenue." };
    }
}
