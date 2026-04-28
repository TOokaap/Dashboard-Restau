import mongoose, { Schema, Document, Types } from "mongoose";

export interface ISlotRange {
    from: string;
    to: string;
}

export interface IZoneClosure extends Document {
    etablissementId: Types.ObjectId;
    zoneId: mongoose.Types.ObjectId | null; // null = tout le restaurant
    date: Date;
    slotRanges: ISlotRange[];
    reason?: string;
    createdAt: Date;
    updatedAt: Date;
}

const SlotRangeSchema = new Schema<ISlotRange>(
    {
        from: { type: String, required: true },
        to: { type: String, required: true },
    },
    { _id: false }
);

const ZoneClosureSchema = new Schema<IZoneClosure>(
    {
        etablissementId: {
            type: Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
        zoneId: { type: Schema.Types.ObjectId, ref: "Zone", default: null },
        date: { type: Date, required: true },
        slotRanges: { type: [SlotRangeSchema], default: [] },
        reason: { type: String, trim: true, maxlength: 100, default: null },
    },
    { timestamps: true }
);

ZoneClosureSchema.index({ etablissementId: 1 });
ZoneClosureSchema.index(
    { etablissementId: 1, zoneId: 1, date: 1 },
    { unique: true }
);

const ZoneClosure =
    mongoose.models.ZoneClosure ||
    mongoose.model<IZoneClosure>("ZoneClosure", ZoneClosureSchema);

export default ZoneClosure;
