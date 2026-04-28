import mongoose, { Schema, Document, Types } from "mongoose";

export interface IReservation extends Document {
    etablissementId: Types.ObjectId;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    date: Date;
    time: string;
    guests: number;
    message?: string;
    status:
        | "pending_email"
        | "pending_confirm"
        | "confirmed"
        | "refused"
        | "cancelled";
    emailToken: string;
    emailVerifiedAt?: Date;
    emailTokenExpiresAt: Date;
    tableIds: mongoose.Types.ObjectId[];
    tableSource: "client" | "admin" | null;
    createdAt: Date;
    updatedAt: Date;
}

const ReservationSchema = new Schema<IReservation>(
    {
        etablissementId: {
            type: Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
        firstName: {
            type: String,
            required: [true, "Le prénom est requis"],
            trim: true,
        },
        lastName: {
            type: String,
            required: [true, "Le nom est requis"],
            trim: true,
        },
        email: {
            type: String,
            required: [true, "L'email est requis"],
            trim: true,
            lowercase: true,
        },
        phone: {
            type: String,
            required: [true, "Le téléphone est requis"],
            trim: true,
        },
        date: {
            type: Date,
            required: [true, "La date est requise"],
        },
        time: {
            type: String,
            required: [true, "L'heure est requise"],
        },
        guests: {
            type: Number,
            required: [true, "Le nombre de personnes est requis"],
            min: 1,
        },
        message: {
            type: String,
            maxlength: 500,
        },
        status: {
            type: String,
            enum: [
                "pending_email",
                "pending_confirm",
                "confirmed",
                "refused",
                "cancelled",
            ],
            default: "pending_email",
        },
        emailToken: {
            type: String,
            required: true,
        },
        emailVerifiedAt: {
            type: Date,
            default: null,
        },
        emailTokenExpiresAt: {
            type: Date,
            required: true,
        },
        tableIds: {
            type: [{ type: Schema.Types.ObjectId, ref: "Table" }],
            default: [],
        },
        tableSource: {
            type: String,
            enum: ["client", "admin", null],
            default: null,
        },
    },
    { timestamps: true }
);

ReservationSchema.index({ etablissementId: 1 });
ReservationSchema.index({ etablissementId: 1, date: 1, status: 1 });
ReservationSchema.index({ emailToken: 1 }); // global — les liens email n'ont pas de contexte établissement

const Reservation =
    mongoose.models.Reservation ||
    mongoose.model<IReservation>("Reservation", ReservationSchema);

export default Reservation;
