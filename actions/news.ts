"use server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import { deleteFromSupabase } from "@/lib/supabaseAdmin";
import { newsSchema, newsState } from "@/lib/validations/newsValidation";
import News, { newsItem } from "@/models/news.schema";
import { revalidatePath } from "next/cache";
import { revalidateSite } from "./revalidate";

async function getEtablissementId(): Promise<string | null> {
    const session = await auth();
    if (!session?.user) return null;
    return (session.user as any).etablissementId ?? null;
}

export async function createNews(prevState: newsState, formData: FormData) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { message: "Non autorisé", success: false };

    const rawData = {
        title: formData.get("title") as string,
        slug: formData.get("slug") as string,
        description: formData.get("description") as string,
        content: formData.get("content") as string,
        urlImage: (formData.get("urlImage") as string) || "",
        status: formData.get("status") as string,
        category: "Actualités",
    };

    const validatedFields = newsSchema.safeParse(rawData);

    if (!validatedFields.success) {
        await deleteFromSupabase(rawData.urlImage, "news");
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: "Formulaire invalide.",
            inputs: rawData,
            success: false,
        };
    }

    try {
        await connectDB();

        const existingNews = await News.findOne({
            etablissementId,
            title: validatedFields.data.title,
        });
        if (existingNews) {
            await deleteFromSupabase(rawData.urlImage, "news");
            return {
                success: false,
                message: "Un article avec ce titre existe déjà.",
                errors: { title: ["Ce titre est déjà utilisé."] },
            };
        }

        const newNews = new News({
            ...validatedFields.data,
            etablissementId,
            author: {
                name: (await auth())?.user?.name,
            },
        });

        await newNews.save();

        revalidatePath("/admin/news");
        revalidatePath("/");
        await revalidateSite("news", "/news");

        return {
            message:
                validatedFields.data.status === "published"
                    ? "Article publié avec succès !"
                    : "Article enregistré avec succès !",
            success: true,
            errors: {},
            inputs: {},
        };
    } catch (error) {
        console.error(error);
        return {
            message: "Erreur lors de la création de l'article.",
            success: false,
            errors: {},
        };
    }
}

export async function updateNews(
    prevState: newsState,
    formData: FormData,
    id: string
) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { message: "Non autorisé", success: false };

    const rawData = {
        title: formData.get("title") as string,
        slug: formData.get("slug") as string,
        description: formData.get("description") as string,
        content: formData.get("content") as string,
        urlImage: (formData.get("urlImage") as string) || "",
        status: "published",
        category: "Actualités",
    };

    const validatedFields = newsSchema.safeParse(rawData);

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

        const updatedNews = await News.findOneAndUpdate(
            { _id: id, etablissementId },
            { $set: validatedFields.data },
            { new: true }
        );

        if (!updatedNews) {
            return { success: false, message: "Élément non trouvé." };
        }

        revalidatePath("/news");
        revalidatePath("/");
        revalidatePath(`/news/${updatedNews.slug}`);
        await revalidateSite("news", "/news");
    } catch (error) {
        console.error(error);
        return {
            message: "Erreur lors de la création de l'article.",
            success: false,
            errors: {},
        };
    }

    return {
        message: "Article modifié !",
        success: true,
        newSlug: rawData.slug,
    };
}

export async function getNews(status?: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return [];

    try {
        await connectDB();

        const query: any = { etablissementId };
        if (status && status !== "all") query.status = status;

        const news = await News.find(query).sort({ createdAt: -1 }).lean();
        return JSON.parse(JSON.stringify(news));
    } catch (error) {
        console.error(error);
        return [];
    }
}

export async function deleteNews(id: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { message: "Non autorisé", success: false };

    try {
        await connectDB();

        const newsItem = await News.findOne({ _id: id, etablissementId });
        if (!newsItem) return { success: false, message: "Article non trouvé" };

        if (newsItem.urlImage) {
            await deleteFromSupabase(newsItem.urlImage, "news");
        }

        await News.findOneAndDelete({ _id: id, etablissementId });

        revalidatePath("/admin/news");
        revalidatePath("/news");
        await revalidateSite("news", "/news");

        return { success: true };
    } catch (error) {
        console.error("Erreur de suppression", error);
        return { success: false, error: "Erreur lors de la suppression" };
    }
}

export async function getNewsBySlug(slug: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return null;

    try {
        await connectDB();
        const news = await News.findOne({ etablissementId, slug }).lean();
        if (!news) return null;
        return JSON.parse(JSON.stringify(news));
    } catch (error) {
        console.error("Erreur récupération article:", error);
        return null;
    }
}

export async function updateNewsStatus(news: newsItem, status: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false };

    try {
        await connectDB();

        await News.findOneAndUpdate(
            { _id: news._id, etablissementId },
            { status }
        );

        revalidatePath(`/news/${news.slug}`);
        revalidatePath("/news");
        await revalidateSite("news", "/news");
        return { success: true };
    } catch (error) {
        return { success: false };
    }
}
