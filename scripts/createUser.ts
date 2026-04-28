import mongoose from "mongoose";
import bcrypt from "bcryptjs";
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
        socialLinks: {
            instagram: { type: String, default: null },
            facebook: { type: String, default: null },
            tiktok: { type: String, default: null },
            tripadvisor: { type: String, default: null },
            thefork: { type: String, default: null },
        },
    },
    { timestamps: true }
);

const UserSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        urlAvatar: { type: String, default: "" },
        role: {
            type: String,
            enum: ["admin", "superadmin"],
            default: "admin",
        },
        etablissementId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Etablissement",
            required: false,
            default: null,
        },
    },
    { timestamps: true }
);

const Etablissement =
    mongoose.models.Etablissement ||
    mongoose.model("Etablissement", EtablissementSchema);

const User = mongoose.models.User || mongoose.model("User", UserSchema);

// ─── Args ──────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const get = (key: string) => {
    const arg = args.find((a) => a.startsWith(`--${key}=`));
    if (!arg) return undefined;
    return arg.slice(`--${key}=`.length);
};

const isSuperadmin = args.includes("--superadmin");

// Args établissement (non requis en mode superadmin)
const etablissementName    = get("etablissement-name");
const etablissementAddress = get("etablissement-address");
const etablissementPhone   = get("etablissement-phone");
const etablissementEmail   = get("etablissement-email");

// Args user
const userName     = get("user-name");
const userEmail    = get("user-email");
const userPassword = get("user-password");
const userRole     = isSuperadmin ? "superadmin" : (get("user-role") ?? "admin");

const missing = [
    !userName     && "--user-name",
    !userEmail    && "--user-email",
    !userPassword && "--user-password",
    ...(!isSuperadmin ? [
        !etablissementName    && "--etablissement-name",
        !etablissementAddress && "--etablissement-address",
        !etablissementPhone   && "--etablissement-phone",
        !etablissementEmail   && "--etablissement-email",
    ] : []),
].filter(Boolean);

if (missing.length > 0) {
    console.error("❌ Arguments manquants :", missing.join(", "));
    console.error(`
Usage admin :
  pnpm create-user \\
    --etablissement-name="Le Bistro" \\
    --etablissement-address="12 rue de la Paix, Paris" \\
    --etablissement-phone="01 23 45 67 89" \\
    --etablissement-email="contact@lebistro.fr" \\
    --user-name="Jean Dupont" \\
    --user-email="jean@lebistro.fr" \\
    --user-password="motdepasse"

Usage superadmin :
  pnpm create-user \\
    --superadmin \\
    --user-name="Theo" \\
    --user-email="theo@monservice.com" \\
    --user-password="motdepasse"
`);
    process.exit(1);
}

// ─── Script ───────────────────────────────────────────────────────────────────

async function setup() {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI manquant dans .env.local");

    console.log("📡 Connexion à MongoDB...");
    await mongoose.connect(uri);
    console.log("✅ Connecté\n");

    const existingUser = await User.findOne({ email: userEmail });
    if (existingUser) {
        console.error(`❌ Un utilisateur existe déjà avec l'email : ${userEmail}`);
        await mongoose.disconnect();
        process.exit(1);
    }

    const hashedPassword = await bcrypt.hash(userPassword!, 10);

    if (isSuperadmin) {
        // ── Mode superadmin — sans établissement ──
        const user = await User.create({
            name: userName,
            email: userEmail,
            password: hashedPassword,
            role: "superadmin",
        });

        console.log(`✅ Superadmin créé : ${user.email}`);
        console.log("\n🔐 Compte superadmin");
        console.log("─────────────────────────────────────────────────────");
        console.log(`   Email    : ${user.email}`);
        console.log(`   Password : ${userPassword}`);
        console.log(`   Rôle     : superadmin`);
        console.log("─────────────────────────────────────────────────────\n");
    } else {
        // ── Mode admin — avec établissement ──
        let etablissement = await Etablissement.findOne({ email: etablissementEmail });

        if (etablissement) {
            console.log(`⚠️  Établissement déjà existant : ${etablissement.name}`);
        } else {
            etablissement = await Etablissement.create({
                name: etablissementName,
                address: etablissementAddress,
                phone: etablissementPhone,
                email: etablissementEmail,
            });
            console.log(`✅ Établissement créé : ${etablissement.name}`);
        }

        const user = await User.create({
            name: userName,
            email: userEmail,
            password: hashedPassword,
            role: userRole,
            etablissementId: etablissement._id,
        });

        console.log(`✅ Utilisateur créé : ${user.email}`);
        console.log("\n🎉 Nouveau client configuré !");
        console.log("─────────────────────────────────────────────────────");
        console.log(`   Établissement : ${etablissement.name}`);
        console.log(`   Admin email   : ${user.email}`);
        console.log(`   Admin password: ${userPassword}`);
        console.log(`   Rôle          : ${user.role}`);
        console.log("─────────────────────────────────────────────────────\n");
    }

    await mongoose.disconnect();
    process.exit(0);
}

setup().catch((err) => {
    console.error("❌ Erreur :", err);
    mongoose.disconnect();
    process.exit(1);
});
