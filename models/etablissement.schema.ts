import mongoose, { Schema, Document } from "mongoose";

export interface ISocialLinks {
    instagram?: string;
    facebook?: string;
    tiktok?: string;
    tripadvisor?: string;
    thefork?: string;
}

export interface IFeatures {
    menu: boolean;
    events: boolean;
    news: boolean;
    gallery: boolean;
    reservations: boolean;
}

export interface IEtablissement extends Document {
    name: string;
    address: string;
    phone: string;
    email: string;
    description?: string;
    siteUrl?: string;
    mapEmbedUrl?: string;
    socialLinks: ISocialLinks;
    features: IFeatures;
    createdAt: Date;
    updatedAt: Date;
}

const EtablissementSchema = new Schema<IEtablissement>(
    {
        name: { type: String, required: true, trim: true },
        address: { type: String, required: true, trim: true },
        phone: { type: String, required: true, trim: true },
        email: { type: String, required: true, trim: true, lowercase: true },
        description: { type: String, trim: true, maxlength: 500 },
        siteUrl: { type: String, trim: true, default: null },
        mapEmbedUrl: { type: String, trim: true, default: null },
        socialLinks: {
            instagram: { type: String, trim: true, default: null },
            facebook: { type: String, trim: true, default: null },
            tiktok: { type: String, trim: true, default: null },
            tripadvisor: { type: String, trim: true, default: null },
        },
        features: {
            menu:         { type: Boolean, default: true },
            events:       { type: Boolean, default: true },
            news:         { type: Boolean, default: true },
            gallery:      { type: Boolean, default: true },
            reservations: { type: Boolean, default: true },
        },
    },
    { timestamps: true }
);

const Etablissement =
    mongoose.models.Etablissement ||
    mongoose.model<IEtablissement>("Etablissement", EtablissementSchema);

export default Etablissement;
