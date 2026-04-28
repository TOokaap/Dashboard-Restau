import mongoose from "mongoose";
import { randomBytes, createHash } from "crypto";
import * as dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

// ─── Schémas inline ────────────────────────────────────────────────────────────

const EtablissementSchema = new mongoose.Schema(
    { name: String, email: String },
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

const Etablissement =
    mongoose.models.Etablissement ||
    mongoose.model("Etablissement", EtablissementSchema);

const ApiKey = mongoose.models.ApiKey || mongoose.model("ApiKey", ApiKeySchema);

// ─── Args ──────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const labelArg = args.find((a) => a.startsWith("--label="))?.split("=")[1];
const emailArg = args.find((a) => a.startsWith("--email="))?.split("=")[1];
const idArg = args.find((a) => a.startsWith("--id="))?.split("=")[1];

if (!labelArg || (!emailArg && !idArg)) {
    console.error(
        "❌ Usage : pnpm create-api-key --email=<email> --label=<label>"
    );
    console.error(
        "           pnpm create-api-key --id=<objectId> --label=<label>"
    );
    process.exit(1);
}

// ─── Script ───────────────────────────────────────────────────────────────────

async function createApiKey() {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI manquant dans .env.local");

    console.log("📡 Connexion à MongoDB...");
    await mongoose.connect(uri);
    console.log("✅ Connecté\n");

    // Trouver l'établissement par id ou email
    const etablissement = idArg
        ? await Etablissement.findById(idArg)
        : await Etablissement.findOne({ email: emailArg });
    if (!etablissement) {
        console.error(
            `❌ Aucun établissement trouvé avec l'email : ${emailArg}`
        );
        await mongoose.disconnect();
        process.exit(1);
    }

    console.log(`🏠 Établissement : ${etablissement.name}`);

    // Générer la clé
    const rawKey = `sk_live_${randomBytes(24).toString("hex")}`;
    const prefix = rawKey.slice(0, 16);
    const keyHash = createHash("sha256").update(rawKey).digest("hex");

    await ApiKey.create({
        prefix,
        keyHash,
        etablissementId: etablissement._id,
        label: labelArg,
    });

    console.log("\n🔑 Clé API créée !");
    console.log("─────────────────────────────────────────────────────");
    console.log(`   Établissement : ${etablissement.name}`);
    console.log(`   Label         : ${labelArg}`);
    console.log(`   Clé           : ${rawKey}`);
    console.log("─────────────────────────────────────────────────────");
    console.log(
        "⚠️  Copiez cette clé maintenant — elle ne sera plus jamais affichée.\n"
    );

    await mongoose.disconnect();
    process.exit(0);
}

createApiKey().catch((err) => {
    console.error("❌ Erreur :", err);
    mongoose.disconnect();
    process.exit(1);
});
