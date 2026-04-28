import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
    callbacks: {
        jwt({ token, user }) {
            if (user) {
                token.etablissementId = (user as any).etablissementId;
                token.role = (user as any).role;
                token.urlAvatar = (user as any).urlAvatar; // ← ajouté
            }
            return token;
        },
        session({ session, token }) {
            if (session.user) {
                (session.user as any).etablissementId = token.etablissementId;
                (session.user as any).role = token.role;
                (session.user as any).urlAvatar = token.urlAvatar; // ← ajouté
            }
            return session;
        },
    },
    pages: {
        signIn: "/login",
    },
    providers: [],
};
