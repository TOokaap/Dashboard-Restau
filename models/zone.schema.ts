import mongoose, { Schema, Document, Types } from "mongoose";

export interface IZone extends Document {
    etablissementId: Types.ObjectId;
    name: string;
    gridCols: number;
    gridRows: number;
    isActive: boolean;
    disabledReason?: string;
    order: number;
    createdAt: Date;
    updatedAt: Date;
}

const ZoneSchema = new Schema<IZone>(
    {
        etablissementId: {
            type: Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
        name: {
            type: String,
            required: [true, "Le nom de la zone est requis"],
            trim: true,
        },
        gridCols: {
            type: Number,
            required: true,
            min: 5,
            max: 30,
            default: 10,
        },
        gridRows: { type: Number, required: true, min: 5, max: 20, default: 8 },
        isActive: { type: Boolean, default: true },
        disabledReason: { type: String, trim: true },
        order: { type: Number, required: true, default: 0 },
    },
    { timestamps: true }
);

ZoneSchema.index({ etablissementId: 1 });
ZoneSchema.index({ etablissementId: 1, order: 1 });

const Zone = mongoose.models.Zone || mongoose.model<IZone>("Zone", ZoneSchema);

export default Zone;
