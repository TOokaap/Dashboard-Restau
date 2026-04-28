import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";
import { authConfig } from "@/auth.config";
import User from "./models/user.schema";

export const { handlers, auth, signIn, signOut } = NextAuth({
    ...authConfig,
    providers: [
        Credentials({
            async authorize(credentials) {
                const parsed = z
                    .object({
                        email: z.string().email(),
                        password: z.string().min(6),
                    })
                    .safeParse(credentials);

                if (!parsed.success) return null;

                const { email, password } = parsed.data;

                await connectDB();
                const user = await User.findOne({ email })
                    .select("+password")
                    .lean();

                if (!user) return null;

                const passwordsMatch = await bcrypt.compare(
                    password,
                    user.password
                );
                if (!passwordsMatch) return null;

                return {
                    id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    urlAvatar: user.urlAvatar,
                    etablissementId: user.etablissementId?.toString() ?? null,
                };
            },
        }),
    ],
});
