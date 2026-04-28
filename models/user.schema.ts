import mongoose, { Schema, Types } from "mongoose";

type userRole = "superadmin" | "admin";

export type user = {
    id: string;
    name: string;
    email: string;
    role: userRole;
    password: string;
    urlAvatar: string;
    etablissementId?: Types.ObjectId;
};

const UserSchema = new Schema<user>(
    {
        role: {
            type: String,
            enum: ["superadmin", "admin"],
            required: true,
            default: "admin",
        },

        name: { type: String, required: true },
        email: { type: String, required: true, unique: false },
        password: { type: String, required: true, select: false },

        urlAvatar: { type: String, default: "" },
        etablissementId: {
            type: Schema.Types.ObjectId,
            ref: "Etablissement",
            required: false,
            default: null,
        },
    },
    { timestamps: true }
);

UserSchema.index({ etablissementId: 1 });

const User = mongoose.models.User || mongoose.model<user>("User", UserSchema);

export default User;
