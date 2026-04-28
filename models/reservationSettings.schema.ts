import mongoose, { Schema, Document, Types } from "mongoose";

export interface IReservationSettings extends Document {
    etablissementId: Types.ObjectId;
    slotInterval: 15 | 30 | 60;
    maxCoversPerSlot: number;
    minNoticeHours: number;
    maxAdvanceDays: number;
    notificationEmail: string;
    emailNotificationsEnabled: boolean;
    maxGuestsPerBooking: number;
    floorPlanEnabled: boolean;
    tableReservationEnabled: boolean;
    tableDuration: number;
    createdAt: Date;
    updatedAt: Date;
}

const ReservationSettingsSchema = new Schema<IReservationSettings>(
    {
        etablissementId: {
            type: Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
        slotInterval: {
            type: Number,
            enum: [15, 30, 60],
            required: true,
            default: 30,
        },
        maxCoversPerSlot: { type: Number, required: true, min: 1, default: 20 },
        minNoticeHours: { type: Number, required: true, min: 0, default: 2 },
        maxAdvanceDays: { type: Number, required: true, min: 1, default: 30 },
        notificationEmail: {
            type: String,
            trim: true,
            lowercase: true,
            default: "",
        },
        emailNotificationsEnabled: { type: Boolean, default: true },
        maxGuestsPerBooking: {
            type: Number,
            required: true,
            min: 1,
            default: 8,
        },
        floorPlanEnabled: { type: Boolean, default: false },
        tableReservationEnabled: { type: Boolean, default: false },
        tableDuration: { type: Number, required: true, min: 30, default: 90 },
    },
    { timestamps: true }
);

ReservationSettingsSchema.index({ etablissementId: 1 }, { unique: true });

const ReservationSettings =
    mongoose.models.ReservationSettings ||
    mongoose.model<IReservationSettings>(
        "ReservationSettings",
        ReservationSettingsSchema
    );

export default ReservationSettings;
