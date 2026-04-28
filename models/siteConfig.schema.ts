import mongoose, { Schema, Types } from "mongoose";

export interface ColorPair {
    background: string;
    foreground: string;
}

export interface ButtonConfig {
    text: string;
    url: string;
}

export interface SiteTheme {
    primary: ColorPair;
    secondary: ColorPair;
    accent: ColorPair;
    borderRadius: string;
    fonts: {
        title: string;
        body: string;
    };
}

export interface ILinkHeader {
    label: string;
    href: string;
    order: number;
}

export interface IHeader {
    brandName: string;
    logoUrl: string;
    navLinks: ILinkHeader[];
    ctaButton: {
        label: string;
        href: string;
    };
}

export interface IRedirectLink {
    label: string;
    href: string;
}

export interface SiteMetadata {
    siteName: string;
    favicon?: string;
}

// ─── Schema de contenu dynamique ─────────────────────────────────────────────

export interface FieldSchema {
    type: "text" | "textarea" | "image" | "url";
    label: string;
    defaultValue?: string;
}

export interface SectionSchema {
    label: string;
    fields: Record<string, FieldSchema>;
}

export interface ContentSchema {
    sections: Record<string, SectionSchema>;
}

// ─── Interface principale ─────────────────────────────────────────────────────

export interface ISiteConfig {
    _id?: string;
    etablissementId: Types.ObjectId;
    theme: SiteTheme;
    header: IHeader;
    metadata: SiteMetadata;
    contentSchema: ContentSchema;
    content: Record<string, Record<string, string>>;
    redirects: IRedirectLink[];
    isActive: boolean;
    versionName: string;
    createdAt?: Date;
    updatedAt?: Date;
}

const SiteConfigSchema = new Schema<ISiteConfig>(
    {
        etablissementId: {
            type: Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
        theme: {
            primary: {
                background: { type: String, default: "#00473e" },
                foreground: { type: String, default: "#ffffff" },
            },
            secondary: {
                background: { type: String, default: "#f3f4f6" },
                foreground: { type: String, default: "#1f2937" },
            },
            accent: {
                background: { type: String, default: "#facc15" },
                foreground: { type: String, default: "#000000" },
            },
            borderRadius: { type: String, default: "0.5rem" },
            fonts: {
                title: { type: String, default: "Playfair Display" },
                body: { type: String, default: "Inter" },
            },
        },
        header: {
            brandName: { type: String, required: true, default: "Mon Restaurant" },
            logoUrl: { type: String, default: "" },
            navLinks: [
                {
                    label: String,
                    href: String,
                    order: Number,
                },
            ],
            ctaButton: {
                label: { type: String, default: "Réserver" },
                href: { type: String, default: "/#reservation" },
            },
        },
        metadata: {
            siteName: { type: String, default: "Mon Restaurant" },
            favicon: String,
        },
        contentSchema: { type: Schema.Types.Mixed, default: {} },
        content: { type: Schema.Types.Mixed, default: {} },
        redirects: {
            type: [{ label: String, href: String }],
            default: [],
        },
        isActive: { type: Boolean, default: false },
        versionName: {
            type: String,
            default: () => `Version du ${new Date().toLocaleString()}`,
        },
    },
    { timestamps: true }
);

SiteConfigSchema.index({ etablissementId: 1 });

const SiteConfig =
    mongoose.models.SiteConfig ||
    mongoose.model<ISiteConfig>("SiteConfig", SiteConfigSchema);

export default SiteConfig;
