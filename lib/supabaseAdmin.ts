"use server";

import { createClient } from "@supabase/supabase-js";

//Utilisable uniquement côté serveur
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function deleteFromSupabase(
    imageUrl: string,
    folder: "news" | "gallery" | "events" | "menu" | "site-config"
) {
    if (!imageUrl || imageUrl.includes("default-image")) return;

    try {
        const bucketName = "dashboard-restau";

        // 1. Extraire la partie après le nom du bucket
        const parts = imageUrl.split(`${bucketName}/`);
        if (parts.length < 2) {
            console.error("Impossible d'extraire le chemin du bucket");
            return;
        }

        // 2. Nettoyage crucial :
        // - On prend la partie après le bucket
        // - On enlève les paramètres de query (?t=...)
        // - ON DÉCODE l'URL (ex: %20 devient un espace)
        // - On enlève un éventuel "/" au début du chemin
        let filePath = decodeURIComponent(parts[1].split("?")[0]);

        if (filePath.startsWith("/")) {
            filePath = filePath.substring(1);
        }

        console.log(folder);

        console.log(filePath);

        if (!filePath.startsWith(`${folder}/`)) {
            console.error(
                `Sécurité : Tentative de supprimer un fichier hors du dossier ${folder}`
            );
            return;
        }

        console.log("Tentative de suppression du fichier :", filePath);

        // 3. Appel de la suppression
        const { data, error } = await supabaseAdmin.storage
            .from(bucketName)
            .remove([filePath]);

        if (error) {
            console.error("Erreur Supabase Storage:", error.message);
        } else {
            console.log("Réponse Supabase (data) :", data);
            // Si data est une liste vide [], c'est que le fichier n'a pas été trouvé
        }
    } catch (err) {
        console.error("Erreur lors de la suppression :", err);
    }
}
