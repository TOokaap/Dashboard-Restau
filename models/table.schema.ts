import mongoose, { Schema, Document, Types } from "mongoose";

export type TableShape = "square" | "round" | "rectangle";

export interface ITable extends Document {
    etablissementId: Types.ObjectId;
    name: string;
    shape: TableShape;
    minCapacity: number;
    maxCapacity: number;
    col: number;
    row: number;
    colSpan: number;
    rowSpan: number;
    zoneId: mongoose.Types.ObjectId;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const TableSchema = new Schema<ITable>(
    {
        etablissementId: {
            type: Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
        name: {
            type: String,
            required: [true, "Le nom de la table est requis"],
            trim: true,
        },
        shape: {
            type: String,
            enum: ["square", "round", "rectangle"],
            required: true,
            default: "square",
        },
        minCapacity: { type: Number, required: true, min: 1, default: 1 },
        maxCapacity: { type: Number, required: true, min: 1, default: 2 },
        col: { type: Number, required: true, min: 0 },
        row: { type: Number, required: true, min: 0 },
        colSpan: { type: Number, required: true, min: 1, max: 4, default: 1 },
        rowSpan: { type: Number, required: true, min: 1, max: 4, default: 1 },
        zoneId: {
            type: Schema.Types.ObjectId,
            ref: "Zone",
            required: true,
        },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

TableSchema.index({ etablissementId: 1 });
TableSchema.index({ etablissementId: 1, zoneId: 1 });
TableSchema.index({ etablissementId: 1, zoneId: 1, col: 1, row: 1 });

const Table =
    mongoose.models.Table || mongoose.model<ITable>("Table", TableSchema);

export default Table;
