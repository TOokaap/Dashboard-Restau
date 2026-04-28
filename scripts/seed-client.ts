import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { randomBytes, createHash } from "crypto";
import * as dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

// ─── Schémas inline ────────────────────────────────────────────────────────────

const EtablissementSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        address: { type: String, required: true },
        phone: { type: String, required: true },
        email: { type: String, required: true, lowercase: true },
        description: String,
        siteUrl: String,
        mapEmbedUrl: String,
        socialLinks: {
            instagram: { type: String, default: null },
            facebook: { type: String, default: null },
            tiktok: { type: String, default: null },
            tripadvisor: { type: String, default: null },
            thefork: { type: String, default: null },
        },
        features: {
            menu: { type: Boolean, default: true },
            events: { type: Boolean, default: true },
            news: { type: Boolean, default: true },
            gallery: { type: Boolean, default: true },
            reservations: { type: Boolean, default: true },
        },
    },
    { timestamps: true }
);

const UserSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true },
        password: { type: String, required: true },
        urlAvatar: { type: String, default: "" },
        role: { type: String, enum: ["admin", "superadmin"], default: "admin" },
        etablissementId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
    },
    { timestamps: true }
);

const ApiKeySchema = new mongoose.Schema(
    {
        prefix: { type: String, required: true },
        keyHash: { type: String, required: true, unique: true },
        etablissementId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
        label: { type: String, required: true },
        lastUsedAt: Date,
    },
    { timestamps: true }
);

const SiteConfigSchema = new mongoose.Schema(
    {
        etablissementId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
        theme: { type: mongoose.Schema.Types.Mixed, default: {} },
        header: { type: mongoose.Schema.Types.Mixed, default: {} },
        metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
        contentSchema: { type: mongoose.Schema.Types.Mixed, default: {} },
        content: { type: mongoose.Schema.Types.Mixed, default: {} },
        redirects: { type: Array, default: [] },
        isActive: { type: Boolean, default: true },
        versionName: { type: String, default: "Version initiale" },
    },
    { timestamps: true }
);

const OpeningHoursSchema = new mongoose.Schema(
    {
        etablissementId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
        },
        dayOfWeek: { type: Number, min: 0, max: 6, required: true },
        isClosed: { type: Boolean, default: false },
        openFrom: { type: String, default: "08:00" },
        openTo: { type: String, default: "19:00" },
        openingRanges: { type: Array, default: [] },
        bookableSlots: { type: Array, default: [] },
    },
    { timestamps: true }
);

const ReservationSettingsSchema = new mongoose.Schema(
    {
        etablissementId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Etablissement",
            required: true,
            unique: true,
        },
        slotInterval: { type: Number, enum: [15, 30, 60], default: 30 },
        maxCoversPerSlot: { type: Number, default: 20 },
        minNoticeHours: { type: Number, default: 2 },
        maxAdvanceDays: { type: Number, default: 30 },
        notificationEmail: { type: String, default: "" },
        emailNotificationsEnabled: { type: Boolean, default: true },
        maxGuestsPerBooking: { type: Number, default: 8 },
        floorPlanEnabled: { type: Boolean, default: false },
        tableReservationEnabled: { type: Boolean, default: false },
        tableDuration: { type: Number, default: 90 },
    },
    { timestamps: true }
);

const Etablissement =
    mongoose.models.Etablissement ||
    mongoose.model("Etablissement", EtablissementSchema);
const User = mongoose.models.User || mongoose.model("User", UserSchema);
const ApiKey = mongoose.models.ApiKey || mongoose.model("ApiKey", ApiKeySchema);
const SiteConfig =
    mongoose.models.SiteConfig ||
    mongoose.model("SiteConfig", SiteConfigSchema);
const OpeningHours =
    mongoose.models.OpeningHours ||
    mongoose.model("OpeningHours", OpeningHoursSchema);
const ReservationSettings =
    mongoose.models.ReservationSettings ||
    mongoose.model("ReservationSettings", ReservationSettingsSchema);

// ─── Parsing des arguments CLI ─────────────────────────────────────────────────

const args = process.argv.slice(2);
const get = (key: string): string | undefined => {
    const arg = args.find((a) => a.startsWith(`--${key}=`));
    return arg ? arg.slice(`--${key}=`.length) : undefined;
};

const name         = get("name");
const address      = get("address");
const phone        = get("phone");
const email        = get("email");
const siteUrl      = get("site-url");
const userName     = get("user-name");
const userEmail    = get("user-email");
const userPassword = get("user-password");
const apiKeyLabel  = get("api-key-label") ?? "Site public";

const missing = [
    !name         && "--name",
    !address      && "--address",
    !phone        && "--phone",
    !email        && "--email",
    !userName     && "--user-name",
    !userEmail    && "--user-email",
    !userPassword && "--user-password",
].filter(Boolean);

if (missing.length > 0) {
    console.error("❌ Arguments manquants :", missing.join(", "));
    console.error(`
Usage :
  pnpm seed-client \\
    --name="Le Bistrot Parisien" \\
    --address="5 rue de Rivoli, 75001 Paris" \\
    --phone="01 42 00 00 00" \\
    --email="contact@bistrot-parisien.fr" \\
    --site-url="http://localhost:3001" \\
    --user-name="Jean Dupont" \\
    --user-email="jean@bistrot-parisien.fr" \\
    --user-password="ChangeMe2024!" \\
    --api-key-label="Site public"
`);
    process.exit(1);
}

// ─── Script ───────────────────────────────────────────────────────────────────

async function seedClient() {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI manquant dans .env.local");

    console.log("📡 Connexion à MongoDB...");
    await mongoose.connect(uri);
    console.log("✅ Connecté\n");

    // 1. Etablissement
    const etablissement = await Etablissement.create({
        name,
        address,
        phone,
        email,
        siteUrl: siteUrl ?? "",
        features: {
            menu: true,
            events: true,
            news: true,
            gallery: true,
            reservations: true,
        },
    });
    console.log(`✅ Etablissement créé : ${etablissement.name} (id: ${etablissement._id})`);

    // 2. User admin
    const existingUser = await User.findOne({ email: userEmail });
    if (existingUser) {
        console.error(`❌ Un utilisateur existe déjà avec l'email : ${userEmail}`);
        await mongoose.disconnect();
        process.exit(1);
    }

    const hashedPassword = await bcrypt.hash(userPassword!, 10);
    await User.create({
        name: userName,
        email: userEmail,
        password: hashedPassword,
        role: "admin",
        etablissementId: etablissement._id,
    });
    console.log(`✅ User admin créé : ${userEmail}`);

    // 3. Clé API
    const rawKey = `sk_live_${randomBytes(24).toString("hex")}`;
    const prefix = rawKey.slice(0, 16);
    const keyHash = createHash("sha256").update(rawKey).digest("hex");

    await ApiKey.create({
        prefix,
        keyHash,
        etablissementId: etablissement._id,
        label: apiKeyLabel,
    });
    console.log(`✅ Clé API créée : label = ${apiKeyLabel}`);

    // 4. SiteConfig
    await SiteConfig.create({
        etablissementId: etablissement._id,
        theme: {
            primary: { background: "#1a1a1a", foreground: "#ffffff" },
            secondary: { background: "#f5f5f5", foreground: "#1a1a1a" },
            accent: { background: "#d4a853", foreground: "#ffffff" },
            borderRadius: "0.5rem",
            fonts: { title: "Playfair Display", body: "Inter" },
        },
        header: {
            brandName: name,
            logoUrl: "",
            navLinks: [
                { label: "Accueil", href: "/", order: 0 },
                { label: "Menu", href: "/menu", order: 1 },
                { label: "Évènements", href: "/events", order: 2 },
                { label: "Galerie", href: "/gallery", order: 3 },
            ],
            ctaButton: { label: "Réserver", href: "/reservation" },
        },
        metadata: { siteName: name, favicon: "" },
        contentSchema: {
            sections: {
                hero: {
                    label: "Section héro",
                    fields: {
                        badge: { type: "text", label: "Badge", defaultValue: "" },
                        title: { type: "text", label: "Titre principal", defaultValue: `Bienvenue chez ${name}` },
                        description: { type: "textarea", label: "Description", defaultValue: "" },
                        image: { type: "image", label: "Image de fond", defaultValue: "" },
                        buttonPrimaryText: { type: "text", label: "Bouton 1 — texte", defaultValue: "Découvrir la carte" },
                        buttonPrimaryUrl: { type: "url", label: "Bouton 1 — lien", defaultValue: "/menu" },
                        buttonSecondaryText: { type: "text", label: "Bouton 2 — texte", defaultValue: "Réserver" },
                        buttonSecondaryUrl: { type: "url", label: "Bouton 2 — lien", defaultValue: "/reservation" },
                    },
                },
                about: {
                    label: "À propos",
                    fields: {
                        title: { type: "text", label: "Titre", defaultValue: "Notre histoire" },
                        quote: { type: "text", label: "Citation", defaultValue: "" },
                        description: { type: "textarea", label: "Description", defaultValue: "" },
                        conclusion: { type: "textarea", label: "Conclusion", defaultValue: "" },
                        image: { type: "image", label: "Image", defaultValue: "" },
                    },
                },
                itemFeatured: {
                    label: "Plat recommandé",
                    fields: {
                        badge: { type: "text", label: "Badge", defaultValue: "Suggestion du chef" },
                        buttonText: { type: "text", label: "Bouton", defaultValue: "Découvrir la carte" },
                        buttonUrl: { type: "url", label: "Bouton — lien", defaultValue: "/menu" },
                        imageFallback: { type: "image", label: "Image de secours", defaultValue: "" },
                    },
                },
                contact: {
                    label: "Contact",
                    fields: {
                        title: { type: "text", label: "Titre", defaultValue: "Venez nous rendre visite" },
                        description: { type: "textarea", label: "Description", defaultValue: "" },
                    },
                },
            },
        },
        content: {
            hero: {
                badge: "",
                title: `Bienvenue chez ${name}`,
                description: "",
                image: "",
                buttonPrimaryText: "Découvrir la carte",
                buttonPrimaryUrl: "/menu",
                buttonSecondaryText: "Réserver",
                buttonSecondaryUrl: "/reservation",
            },
            about: {
                title: "Notre histoire",
                quote: "",
                description: "",
                conclusion: "",
                image: "",
            },
            itemFeatured: {
                badge: "Suggestion du chef",
                buttonText: "Découvrir la carte",
                buttonUrl: "/menu",
                imageFallback: "",
            },
            contact: {
                title: "Venez nous rendre visite",
                description: "",
            },
        },
        redirects: [
            { label: "Accueil", href: "/" },
            { label: "Menu", href: "/menu" },
            { label: "Évènements", href: "/events" },
            { label: "Galerie", href: "/gallery" },
            { label: "Réserver", href: "/reservation" },
        ],
        isActive: true,
        versionName: "Version initiale",
    });
    console.log("✅ SiteConfig créé");

    // 5. Horaires d'ouverture (7 jours)
    const DAY_NAMES = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
    for (let dayOfWeek = 0; dayOfWeek < 7; dayOfWeek++) {
        const isClosed = dayOfWeek === 0; // Dimanche fermé par défaut
        await OpeningHours.updateOne(
            { etablissementId: etablissement._id, dayOfWeek },
            {
                $setOnInsert: {
                    etablissementId: etablissement._id,
                    dayOfWeek,
                    isClosed,
                    openFrom: isClosed ? "" : "08:00",
                    openTo: isClosed ? "" : "19:00",
                    openingRanges: isClosed ? [] : [{ from: "08:00", to: "19:00" }],
                    bookableSlots: [],
                },
            },
            { upsert: true }
        );
    }
    console.log(`✅ Horaires créés : ${DAY_NAMES.join(", ")}`);

    // 6. Paramètres de réservation
    await ReservationSettings.updateOne(
        { etablissementId: etablissement._id },
        {
            $setOnInsert: {
                etablissementId: etablissement._id,
                slotInterval: 30,
                maxCoversPerSlot: 20,
                minNoticeHours: 2,
                maxAdvanceDays: 30,
                notificationEmail: userEmail,
                emailNotificationsEnabled: true,
                maxGuestsPerBooking: 8,
                floorPlanEnabled: false,
                tableReservationEnabled: false,
                tableDuration: 90,
            },
        },
        { upsert: true }
    );
    console.log("✅ Paramètres réservation créés");

    console.log("\n─────────────────────────────────────────────────────────");
    console.log("  NOUVEAU CLIENT PROVISIONNÉ");
    console.log("─────────────────────────────────────────────────────────");
    console.log(`  Etablissement    : ${name}`);
    console.log(`  Etablissement ID : ${etablissement._id}`);
    console.log(`  Dashboard        : ${userEmail} / ${userPassword}`);
    console.log(`  API Key          : ${rawKey}`);
    console.log("─────────────────────────────────────────────────────────");
    console.log("  ⚠️  Copiez la clé maintenant — elle ne sera plus affichée");
    console.log("─────────────────────────────────────────────────────────\n");

    await mongoose.disconnect();
    process.exit(0);
}

seedClient().catch((err) => {
    console.error("❌ Erreur :", err);
    mongoose.disconnect();
    process.exit(1);
});
