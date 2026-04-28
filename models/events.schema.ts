import mongoose, { Schema, Document, Types } from "mongoose";

export interface IEvent extends Document {
    etablissementId: Types.ObjectId;
    title: string;
    slug: string;
    description: string;
    shortDescription: string;
    date: Date;
    startTime: string; // ex: "18:30"
    endTime?: string; // ex: "20:30"
    location: string;
    urlImage: string;
    price: number; // 0 pour gratuit
    capacity?: number; // Nombre de places max
    status: "draft" | "published" | "cancelled" | "completed";
    category: "workshop" | "music" | "tasting" | "community";
    isFull: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
    {
        etablissementId: {
            type: Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
        title: {
            type: String,
            required: [true, "Le titre est requis"],
            trim: true,
        },
        slug: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: [true, "La description est requise"],
        },
        shortDescription: {
            type: String,
            maxlength: 150,
        },
        date: {
            type: Date,
            required: [true, "La date de l'événement est requise"],
        },
        startTime: {
            type: String,
            required: true,
        },
        endTime: {
            type: String,
        },
        location: {
            type: String,
            default: "Fresh Coffee, Béthune",
        },
        urlImage: {
            type: String,
            required: true,
        },
        price: {
            type: Number,
            default: 0,
        },
        capacity: {
            type: Number,
            default: null,
        },
        category: {
            type: String,
            enum: ["workshop", "music", "tasting", "community"],
            default: "community",
        },
        status: {
            type: String,
            enum: ["draft", "published", "cancelled", "completed"],
            default: "draft",
        },
        isFull: { type: Boolean, default: false, required: true },
    },
    { timestamps: true }
);

EventSchema.index({ etablissementId: 1 });
EventSchema.index({ etablissementId: 1, slug: 1 }, { unique: true });
EventSchema.index({ etablissementId: 1, date: -1, status: 1 });

const Event =
    mongoose.models.Event || mongoose.model<IEvent>("Event", EventSchema);

export default Event;
