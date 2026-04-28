"use server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Etablissement from "@/models/etablissement.schema";

async function getSiteUrl(): Promise<string | null> {
    const session = await auth();
    if (!session?.user) return null;
    const etablissementId = (session.user as any).etablissementId;
    if (!etablissementId) return null;
    await connectDB();
    const etab = await Etablissement.findById(etablissementId)
        .select("siteUrl")
        .lean();
    return (etab as any)?.siteUrl ?? null;
}

export async function revalidateSite(tag: string, warmupPath: string = "/"): Promise<void> {
    const siteUrl = await getSiteUrl();
    console.log(siteUrl);
    if (!siteUrl) return;

    const secret = process.env.REVALIDATE_SECRET;
    if (!secret) {
        console.warn(
            "REVALIDATE_SECRET manquant — revalidation distante ignorée."
        );
        return;
    }

    try {
        const res = await fetch(`${siteUrl}/api/revalidate`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-revalidate-secret": secret,
            },
            body: JSON.stringify({ tag }),
        });
        if (!res.ok) {
            console.error(`Revalidation distante échouée : ${res.status}`);
            return;
        }
        // Pre-warm : déclenche la régénération ISR immédiatement côté serveur
        // pour que le 1er rechargement utilisateur voie déjà le contenu frais.
        fetch(`${siteUrl}${warmupPath}`, { cache: "no-store" }).catch(() => {});
    } catch (err) {
        console.error("Erreur réseau lors de la revalidation distante :", err);
    }
}
