import mongoose, { Schema, Document, Types } from "mongoose";

export interface CategoryItem extends Document {
    etablissementId: Types.ObjectId;
    name: string;
    description?: string;
    slug: string;
    parent: mongoose.Types.ObjectId | null; // ID d'une autre catégorie
    children?: CategoryItem[];
    order: number;
    isActive: boolean;
    isFormula: boolean;
    price?: number;
}

const CategorySchema = new Schema<CategoryItem>({
    etablissementId: {
        type: Schema.Types.ObjectId,
        ref: "Etablissement",
        required: true,
    },
    name: { type: String, required: true },
    description: { type: String },
    slug: { type: String, required: true, index: true },
    // Si parent est null, c'est une catégorie principale
    // Sinon, c'est une sous-catégorie
    parent: {
        type: Schema.Types.ObjectId,
        ref: "Category",
        default: null,
        index: true,
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
    isFormula: { type: Boolean, default: false },
    price: { type: Number, default: null },
});

CategorySchema.index({ etablissementId: 1 });
CategorySchema.index({ etablissementId: 1, slug: 1 }, { unique: true });
CategorySchema.index({ etablissementId: 1, isActive: 1, order: 1 });

const Category =
    mongoose.models.Category ||
    mongoose.model<CategoryItem>("Category", CategorySchema);

export default Category;
