import mongoose, { Schema, Document, Types } from "mongoose";

export interface IApiKey extends Document {
    prefix: string;
    keyHash: string;
    etablissementId: Types.ObjectId;
    label: string;
    lastUsedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const ApiKeySchema = new Schema<IApiKey>(
    {
        prefix: { type: String, required: true },
        keyHash: { type: String, required: true, unique: true },
        etablissementId: {
            type: Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
        label: { type: String, required: true },
        lastUsedAt: Date,
    },
    { timestamps: true }
);

ApiKeySchema.index({ etablissementId: 1 });

export default mongoose.models.ApiKey ??
    mongoose.model<IApiKey>("ApiKey", ApiKeySchema);
