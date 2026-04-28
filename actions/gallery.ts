"use server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import { deleteFromSupabase } from "@/lib/supabaseAdmin";
import { PhotoSchema, photoState } from "@/lib/validations/photoValidation";
import Photo from "@/models/photo.schema";
import { revalidatePath } from "next/cache";
import { revalidateSite } from "./revalidate";

async function getEtablissementId(): Promise<string | null> {
    const session = await auth();
    if (!session?.user) return null;
    return (session.user as any).etablissementId ?? null;
}

export async function createPhoto(prevState: photoState, formData: FormData) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { message: "Non autorisé", success: false };

    const rawData = {
        title: formData.get("title") as string,
        alt: formData.get("alt") as string,
        urlImage: (formData.get("urlImage") as string) || "",
        status: formData.get("status") as string,
    };

    const validatedFields = PhotoSchema.safeParse(rawData);

    if (!validatedFields.success) {
        await deleteFromSupabase(rawData.urlImage, "gallery");
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: "Formulaire invalide.",
            inputs: rawData,
            success: false,
        };
    }

    try {
        await connectDB();

        const existingPhoto = await Photo.findOne({
            etablissementId,
            title: validatedFields.data.title,
        });
        if (existingPhoto) {
            await deleteFromSupabase(rawData.urlImage, "gallery");
            return {
                success: false,
                message: "Une photo avec ce titre existe déjà.",
                errors: { title: ["Ce titre est déjà utilisé."] },
            };
        }

        const newPhoto = new Photo({
            ...validatedFields.data,
            etablissementId,
        });

        await newPhoto.save();

        revalidatePath("/gallery");
        await revalidateSite("gallery");

        return {
            message:
                validatedFields.data.status === "published"
                    ? "Photo publié avec succès !"
                    : "Photo enregistré avec succès !",
            success: true,
            errors: {},
            inputs: {},
        };
    } catch (error) {
        console.error(error);
        return {
            message: "Erreur lors de la création de la photo.",
            success: false,
            errors: {},
        };
    }
}

export async function updatePhoto(
    prevState: photoState,
    formData: FormData,
    id: string
) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { message: "Non autorisé", success: false };

    const rawData = {
        title: formData.get("title") as string,
        alt: formData.get("alt") as string,
        urlImage: formData.get("urlImage") as string,
        status: formData.get("status") as string,
        category: "Actualités",
    };

    const validatedFields = PhotoSchema.safeParse(rawData);

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: "Formulaire invalide.",
            inputs: rawData,
            success: false,
        };
    }

    try {
        await connectDB();

        const updatedPhoto = await Photo.findOneAndUpdate(
            { _id: id, etablissementId },
            { $set: validatedFields.data },
            { new: true }
        );

        if (!updatedPhoto) {
            return { success: false, message: "Photo non trouvé." };
        }

        revalidatePath("/gallery");
        await revalidateSite("gallery");
    } catch (error) {
        console.error(error);
        return {
            message: "Erreur lors de la modification de la photo.",
            success: false,
            errors: {},
        };
    }

    return { message: "Photo modifiée !", success: true };
}

export async function getPhotos(status?: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return [];

    try {
        await connectDB();

        const query: any = { etablissementId };
        if (status && status !== "all") query.status = status;

        const photos = await Photo.find(query).sort({ createdAt: -1 }).lean();
        return JSON.parse(JSON.stringify(photos));
    } catch (error) {
        console.error(error);
        return [];
    }
}

export async function deletePhoto(id: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { message: "Non autorisé", success: false };

    try {
        await connectDB();

        const photoItem = await Photo.findOne({ _id: id, etablissementId });
        if (!photoItem) return { success: false, message: "Photo non trouvé" };

        if (photoItem.urlImage) {
            await deleteFromSupabase(photoItem.urlImage, "gallery");
        }

        await Photo.findOneAndDelete({ _id: id, etablissementId });

        revalidatePath("/gallery");
        await revalidateSite("gallery");

        return { success: true };
    } catch (error) {
        console.error("Erreur de suppression", error);
        return { success: false, error: "Erreur lors de la suppression" };
    }
}

export async function updatePublish(
    id: string,
    newStatus: "draft" | "published"
) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { message: "Non autorisé", success: false };

    try {
        await connectDB();

        const updatedStatusPhoto = await Photo.findOneAndUpdate(
            { _id: id, etablissementId },
            { status: newStatus }
        );
        if (!updatedStatusPhoto)
            return { success: false, message: "Photo non trouvé" };

        revalidatePath("/gallery");
        await revalidateSite("gallery");

        return { success: true };
    } catch (error) {
        console.error("Erreur lors de la publication", error);
        return { success: false, error: "Erreur lors de la publication" };
    }
}
