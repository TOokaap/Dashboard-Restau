import mongoose, { Schema, Document, Types } from "mongoose";

export interface IBlockedSlot extends Document {
    etablissementId: Types.ObjectId;
    type: "day" | "slot";
    date: Date;
    time?: string; // ex: "12:30" — uniquement si type === "slot"
    timeFrom?: string; // ← nouveau
    timeTo?: string; // ← nouveau
    reason?: string; // ex: "Jour férié", "Fermeture exceptionnelle"
    blockType: "full" | "floor_plan_only";
    createdAt: Date;
    updatedAt: Date;
}

const BlockedSlotSchema = new Schema<IBlockedSlot>(
    {
        etablissementId: {
            type: Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
        type: {
            type: String,
            enum: ["day", "slot"],
            required: true,
        },
        date: {
            type: Date,
            required: true,
        },
        time: {
            type: String,
            default: null,
        },
        timeFrom: { type: String }, // ← nouveau
        timeTo: { type: String }, // ← nouveau
        reason: {
            type: String,
            trim: true,
            maxlength: 100,
            default: null,
        },
        blockType: {
            type: String,
            enum: ["full", "floor_plan_only"],
            default: "full",
        },
    },
    { timestamps: true }
);

BlockedSlotSchema.index({ etablissementId: 1 });
BlockedSlotSchema.index({ etablissementId: 1, date: 1, type: 1 });

const BlockedSlot =
    mongoose.models.BlockedSlot ||
    mongoose.model<IBlockedSlot>("BlockedSlot", BlockedSlotSchema);

export default BlockedSlot;
