import mongoose, { Schema, Document, Types } from "mongoose";

// Interface TypeScript pour le document News
export type newsItem = {
    _id: any;
    etablissementId: Types.ObjectId;
    title: string;
    slug: string;
    description: string;
    content: string;
    urlImage?: string;
    status: "draft" | "published" | "archived";
    category: string;
    tags?: string[];
    author: {
        name: string;
    };

    publishedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
};

const NewsSchema = new Schema<newsItem>(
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
            lowercase: true,
        },
        description: {
            type: String,
            required: true,
        },
        content: {
            type: String,
            required: true,
        },
        urlImage: {
            type: String,
            default: "",
        },
        status: {
            type: String,
            enum: ["draft", "published", "archived"],
            default: "draft",
        },
        category: {
            type: String,
            default: "Actualités",
        },
        tags: [String],
        author: {
            name: { type: String, required: true },
        },
        publishedAt: { type: Date },
    },
    {
        timestamps: true, // Génère automatiquement createdAt et updatedAt
    }
);

NewsSchema.index({ etablissementId: 1 });
NewsSchema.index({ etablissementId: 1, slug: 1 }, { unique: true });
NewsSchema.index({ etablissementId: 1, status: 1, publishedAt: -1 });

const News =
    mongoose.models.News || mongoose.model<newsItem>("News", NewsSchema);

export default News;
