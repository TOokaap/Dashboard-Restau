// lib/models/label.schema.ts
import mongoose, { Schema, model, models, Types } from "mongoose";

export interface LabelItem {
    _id: string;
    etablissementId: Types.ObjectId;
    label: string; // ex: "Vegan"
    slug: string; // ex: "vegan"
    color: string; // ex: "#10b981" (vert)
    icon?: string; // nom de l'icône Lucide ou Tabler (ex: "Leaf")
    category: "diet" | "quality" | "marketing"; // Pour trier : Régime, Qualité, Marketing
    isFilterable: boolean;
}

export interface LabelGroup {
    category: "diet" | "quality" | "marketing";
    label: string; // Nom affichable de la catégorie
    items: LabelItem[];
}

export type LabelList = {
    label: string; // Le nom affiché (ex: "Fruits à coques")
    category: string; // L'identifiant (ex: "nutFruit")
    items: LabelItem[]; // Les allergènes de cette catégorie
};

const LabelSchema = new Schema<LabelItem>(
    {
        etablissementId: {
            type: Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
        label: { type: String, required: true },
        slug: { type: String, required: true },
        color: { type: String, default: "#64748b" }, // gris par défaut
        icon: { type: String },
        category: {
            type: String,
            enum: ["diet", "quality", "marketing"],
            default: "quality",
        },
        isFilterable: { type: Boolean, default: false },
    },
    { timestamps: true }
);

LabelSchema.index({ etablissementId: 1 });
LabelSchema.index({ etablissementId: 1, slug: 1 }, { unique: true });

export const Label = models.Label || model<LabelItem>("Label", LabelSchema);
