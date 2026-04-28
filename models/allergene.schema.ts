import mongoose, { Document, Schema, Types } from "mongoose";

//Types pour l'UI
export type AllergeneListItem = {
    id: string;
    label: string;
};

// Un groupe tel qu'affiché dans le Dropdown
export type AllergeneList = {
    label: string; // Le nom affiché (ex: "Fruits à coques")
    category: string; // L'identifiant (ex: "nutFruit")
    items: AllergeneListItem[]; // Les allergènes de cette catégorie
};

//Fin
export type allergeneCategory =
    | "cereale"
    | "nutFruit"
    | "originAnimal"
    | "divers";

export interface allergeneItem extends Document {
    _id: any;
    etablissementId: Types.ObjectId;
    label: string;
    category: allergeneCategory;
}

export type AllergeneGroup = {
    label: string;
    category: string;
    items: allergeneItem[];
};

const AllergeneSchema = new Schema<allergeneItem>({
    etablissementId: {
        type: Schema.Types.ObjectId,
        ref: "Etablissement",
        required: true,
    },
    label: { type: String, required: true, index: true },
    category: {
        type: String,
        enum: ["cereale", "nutFruit", "originAnimal", "divers"],
        required: true,
        index: true,
    },
});

AllergeneSchema.index({ etablissementId: 1 });
AllergeneSchema.index({ etablissementId: 1, label: 1 }, { unique: true });
AllergeneSchema.index({ etablissementId: 1, category: 1 });

const Allergene =
    mongoose.models.Allergene ||
    mongoose.model<allergeneItem>("Allergene", AllergeneSchema);

export default Allergene;
