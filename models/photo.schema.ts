import mongoose, { Schema, Document, Types } from "mongoose";

// Interface TypeScript pour le document News
export type photoItem = {
    _id: any;
    etablissementId: Types.ObjectId;
    title: string;
    alt: string;
    urlImage: string;
    status: "draft" | "published";
    createdAt: Date;
    updatedAt: Date;
};

const PhotoSchema = new Schema<photoItem>(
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
        alt: {
            type: String,
            required: [true, "Le alt est requis"],
        },

        urlImage: {
            type: String,
            default: "",
        },
        status: {
            type: String,
            enum: ["draft", "published"],
            default: "draft",
        },
    },
    {
        timestamps: true, // Génère automatiquement createdAt et updatedAt
    }
);

PhotoSchema.index({ etablissementId: 1 });
PhotoSchema.index({ etablissementId: 1, status: 1 });

const Photo =
    mongoose.models.Photo || mongoose.model<photoItem>("Photo", PhotoSchema);

export default Photo;
