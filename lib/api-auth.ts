import { createHash } from "crypto";
import ApiKey from "@/models/ApiKey.schema";
import Etablissement, { IEtablissement } from "@/models/etablissement.schema";
import connectDB from "./mongodb";

export async function validateApiKey(
    request: Request
): Promise<IEtablissement | null> {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return null;

    const rawKey = authHeader.slice(7);
    const keyHash = createHash("sha256").update(rawKey).digest("hex");

    await connectDB();

    const apiKey = await ApiKey.findOne({ keyHash });
    if (!apiKey) return null;

    const etablissement = await Etablissement.findById(apiKey.etablissementId);
    if (!etablissement) return null;

    apiKey.lastUsedAt = new Date();
    await apiKey.save();

    return etablissement;
}
