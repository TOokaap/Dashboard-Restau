import mongoose, { Document, Schema, Types } from "mongoose";

type menuType = "barista" | "cuisine";

interface InterfacePublicData {
    title: string;
    price: number;
    description?: string;
    allergenes: mongoose.Types.ObjectId[];
    labels: mongoose.Types.ObjectId[];
    isFeatured: boolean;
    urlPhoto: string;
    order: number;
}

export interface menuItem extends Document {
    _id: any;
    etablissementId: Types.ObjectId;
    category: any;
    title: string;
    description?: string;
    price: number;
    isAvailable: boolean;
    urlPhoto: string;
    allergenes: any[];
    labels: any[];
    publicData?: InterfacePublicData;
    hasPendingChanges: boolean;
    isPublished: boolean;
    isFeatured: boolean;
    order: number;
}

const MenuItemSchema = new Schema<menuItem>(
    {
        etablissementId: {
            type: Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
        category: {
            type: Schema.Types.ObjectId,
            ref: "Category",
        },

        title: { type: String, required: true },
        description: { type: String, required: false },
        price: { type: Number, required: true },
        isAvailable: { type: Boolean, required: true },
        urlPhoto: { type: String, default: "" },
        allergenes: [
            {
                type: Schema.Types.ObjectId,
                ref: "Allergene",
                default: [],
            },
        ],
        labels: [
            {
                type: Schema.Types.ObjectId,
                ref: "Label",
                default: [],
            },
        ],
        publicData: {
            title: String,
            price: Number,
            description: String,
            urlPhoto: String,
            allergenes: [
                {
                    type: Schema.Types.ObjectId,
                    ref: "Allergene",
                    default: [],
                },
            ],
            labels: [
                {
                    type: Schema.Types.ObjectId,
                    ref: "Label",
                    default: [],
                },
            ],
        },
        hasPendingChanges: { type: Boolean, default: false },
        isPublished: { type: Boolean, default: false },
        isFeatured: { type: Boolean, default: false },
        order: { type: Number, default: 0 },
    },
    {
        timestamps: true, // Utile pour savoir quand a eu lieu la dernière modif
    }
);

MenuItemSchema.index({ etablissementId: 1 });
MenuItemSchema.index({ etablissementId: 1, category: 1, createdAt: -1 });
MenuItemSchema.index({ etablissementId: 1, isPublished: 1 });
MenuItemSchema.index(
    {
        title: "text",
        description: "text",
    },
    {
        weights: { title: 10, description: 5 }, // Donne plus d'importance au titre
        name: "MenuSearchIndex",
    }
);
MenuItemSchema.index({ labels: 1 });
MenuItemSchema.index({ allergenes: 1 });

const Menu =
    mongoose.models.Menu || mongoose.model<menuItem>("Menu", MenuItemSchema);

export default Menu;
