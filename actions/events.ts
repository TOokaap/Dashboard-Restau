"use server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import { deleteFromSupabase } from "@/lib/supabaseAdmin";
import { eventSchema } from "@/lib/validations/eventValidation";
import Event, { IEvent } from "@/models/events.schema";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "./revalidate";

async function getEtablissementId(): Promise<string | null> {
    const session = await auth();
    if (!session?.user) return null;
    return (session.user as any).etablissementId ?? null;
}

export async function createEvent(formData: FormData) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { message: "Non autorisé", success: false };

    const rawData = {
        title: formData.get("title") as string,
        slug: formData.get("slug") as string,
        description: formData.get("description") as string,
        shortDescription: formData.get("shortDescription") as string,
        date: formData.get("date") as string,
        startTime: formData.get("startTime") as string,
        endTime: formData.get("endTime") as string,
        isFull: formData.get("isFull") === "on",
        category: formData.get("category") as string,
        price: formData.get("price") as string,
        capacity: formData.get("capacity") as string,
        urlImage: formData.get("urlImage") as string,
    };

    const validatedFields = eventSchema.safeParse(rawData);

    if (!validatedFields.success) {
        await deleteFromSupabase(rawData?.urlImage, "events");
        return {
            success: false,
            errors: validatedFields.error.flatten().fieldErrors,
            message: "Données invalides. Veuillez vérifier le formulaire.",
        };
    }

    try {
        await connectDB();

        const existingSlug = await Event.findOne({
            etablissementId,
            slug: rawData.slug,
        });

        if (existingSlug) {
            await deleteFromSupabase(rawData?.urlImage, "events");
            return { success: false, message: "Ce titre existe déjà." };
        }

        await Event.create({
            ...validatedFields.data,
            etablissementId,
            status: "published",
        });

        revalidatePath("/events");
        await revalidateSite("events");

        return {
            success: true,
            message: "L'événement a été créé avec succès !",
        };
    } catch (error: any) {
        console.error("Erreur création événement:", error);

        if (error.code === 11000) {
            return {
                success: false,
                message: "Un événement possède déjà ce titre/slug.",
            };
        }

        return {
            success: false,
            message: "Une erreur technique est survenue sur le serveur.",
        };
    }
}

export async function updateEvent(id: string, formData: FormData) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { message: "Non autorisé", success: false };

    const rawData = {
        title: formData.get("title") as string,
        slug: formData.get("slug") as string,
        description: formData.get("description") as string,
        shortDescription: formData.get("shortDescription") as string,
        date: formData.get("date") as string,
        startTime: formData.get("startTime") as string,
        endTime: formData.get("endTime") as string,
        isFull: formData.get("isFull") === "on",
        category: formData.get("category") as string,
        price: formData.get("price") as string,
        urlImage: formData.get("urlImage") as string,
        capacity: formData.get("capacity") as string,
    };

    const validatedFields = eventSchema.safeParse(rawData);

    if (!validatedFields.success) {
        return {
            success: false,
            errors: validatedFields.error.flatten().fieldErrors,
            message: "Données invalides.",
        };
    }

    try {
        await connectDB();

        const existingEvent = await Event.findOne({ _id: id, etablissementId });
        if (!existingEvent) {
            return { success: false, message: "Événement introuvable." };
        }

        if (rawData.urlImage && existingEvent.urlImage !== rawData.urlImage) {
            await deleteFromSupabase(existingEvent.urlImage, "events");
        }

        await Event.findOneAndUpdate(
            { _id: id, etablissementId },
            {
                title: validatedFields.data.title,
                slug: validatedFields.data.slug,
                description: validatedFields.data.description,
                shortDescription: validatedFields.data.shortDescription,
                date: validatedFields.data.date,
                startTime: validatedFields.data.startTime,
                endTime: validatedFields.data.endTime,
                isFull: validatedFields.data.isFull,
                category: validatedFields.data.category,
                price: validatedFields.data.price,
                urlImage: validatedFields.data.urlImage,
                capacity: validatedFields.data.capacity,
            }
        );

        revalidatePath("/events");
        revalidatePath(`/events/${rawData.slug}`);
        await revalidateSite("events");

        return {
            success: true,
            message: "L'événement a été mis à jour !",
        };
    } catch (error: any) {
        console.error("Erreur update événement:", error);
        return {
            success: false,
            message: "Une erreur technique est survenue.",
        };
    }
}

export async function getEvents(filter: "upcoming" | "all" | "past") {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return [];

    try {
        await connectDB();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let query: any = { etablissementId };
        let sortOptions: any = {};

        if (filter === "all") {
            sortOptions = { createdAt: -1 };
        } else if (filter === "upcoming") {
            query = {
                etablissementId,
                date: { $gte: today },
                status: "published",
            };
            sortOptions = { date: 1, startTime: 1 };
        } else if (filter === "past") {
            query = {
                etablissementId,
                date: { $lt: today },
            };
            sortOptions = { date: -1 };
        }

        const events = await Event.find(query).sort(sortOptions).lean();
        return JSON.parse(JSON.stringify(events));
    } catch (error) {
        console.error("Erreur getEvents:", error);
        return [];
    }
}

// Appelée depuis le site public — etablissementId passé en param
export async function getEventsPublic(etablissementId: string) {
    try {
        await connectDB();

        const events = await Event.find({
            etablissementId,
            status: { $ne: "draft" },
        })
            .sort({ date: 1, startTime: 1 })
            .lean();

        return JSON.parse(JSON.stringify(events));
    } catch (error) {
        console.error("Erreur getEventsPublic:", error);
        return [];
    }
}

export async function deleteEvent(id: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { message: "Non autorisé", success: false };

    try {
        await connectDB();

        const eventItem = await Event.findOne({ _id: id, etablissementId });
        if (!eventItem)
            return { success: false, message: "Article non trouvé" };

        if (eventItem.urlImage) {
            await deleteFromSupabase(eventItem.urlImage, "events");
        }

        await Event.findOneAndDelete({ _id: id, etablissementId });

        revalidatePath("/events");
        await revalidateSite("events");

        return { success: true };
    } catch (error) {
        console.error("Erreur de suppression", error);
        return { success: false, error: "Erreur lors de la suppression" };
    }
}

export async function getEventBySlug(slug: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return null;

    try {
        await connectDB();
        const event = await Event.findOne({ etablissementId, slug }).lean();
        if (!event) return null;
        return JSON.parse(JSON.stringify(event));
    } catch (error) {
        console.error("Erreur récupération event:", error);
        return null;
    }
}

export async function updateEventStatus(event: IEvent, status: string) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false };

    try {
        await connectDB();

        await Event.findOneAndUpdate(
            { _id: event._id, etablissementId },
            { status }
        );

        revalidatePath(`/events/${event.slug}`);
        revalidatePath("/events");
        await revalidateSite("events");
        return { success: true };
    } catch (error) {
        return { success: false };
    }
}

export async function updateEventisFull(event: IEvent, isFull: boolean) {
    const etablissementId = await getEtablissementId();
    if (!etablissementId) return { success: false };

    try {
        await connectDB();

        await Event.findOneAndUpdate(
            { _id: event._id, etablissementId },
            { isFull }
        );

        revalidatePath(`/events/${event.slug}`);
        revalidatePath("/events");
        await revalidateSite("events");
        return { success: true };
    } catch (error) {
        return { success: false };
    }
}
