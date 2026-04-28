import mongoose, { Schema, Document, Types } from "mongoose";

export interface ITimeRange {
    from: string;
    to: string;
}

export interface IOpeningHours extends Document {
    etablissementId: Types.ObjectId;
    dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    isClosed: boolean;
    openFrom: string; // conservé pour migration
    openTo: string; // conservé pour migration
    openingRanges: ITimeRange[];
    bookableSlots: ITimeRange[];
    createdAt: Date;
    updatedAt: Date;
}

const TimeRangeSchema = new Schema<ITimeRange>(
    {
        from: { type: String, required: true },
        to: { type: String, required: true },
    },
    { _id: false }
);

const OpeningHoursSchema = new Schema<IOpeningHours>(
    {
        etablissementId: {
            type: Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
        dayOfWeek: {
            type: Number,
            enum: [0, 1, 2, 3, 4, 5, 6],
            required: true,
        },
        isClosed: { type: Boolean, default: false },
        openFrom: { type: String, default: "08:00" },
        openTo: { type: String, default: "19:00" },
        openingRanges: { type: [TimeRangeSchema], default: [] },
        bookableSlots: { type: [TimeRangeSchema], default: [] },
    },
    { timestamps: true }
);

OpeningHoursSchema.index(
    { etablissementId: 1, dayOfWeek: 1 },
    { unique: true }
);

const OpeningHours =
    mongoose.models.OpeningHours ||
    mongoose.model<IOpeningHours>("OpeningHours", OpeningHoursSchema);

export default OpeningHours;
