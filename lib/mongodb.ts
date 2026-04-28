import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
    throw new Error(
        "La variable d'environnement MONGODB_URI n'est pas définie"
    );
}

let cached = (global as any).mongoose as {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
};

if (!cached) {
    cached = (global as any).mongoose = { conn: null, promise: null };
}

export default async function connectDB() {
    if (cached.conn) return cached.conn;

    cached.promise ??= mongoose.connect(MONGODB_URI);
    cached.conn = await cached.promise;
    return cached.conn;
}
