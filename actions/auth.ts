"use server";

import { signOut } from "@/auth";
import { signIn } from "@/auth";
import { AuthError } from "next-auth";

export async function authenticate(
    prevState: string | undefined,
    formData: FormData
) {
    try {
        await signIn("credentials", {
            ...Object.fromEntries(formData),
            redirectTo: "/",
        });
    } catch (error) {
        if (error instanceof AuthError) {
            switch (error.type) {
                case "CredentialsSignin":
                    return "Identifiants invalides.";
                default:
                    return "Une erreur est survenue.";
            }
        }
        throw error; // Important pour la redirection automatique de NextAuth
    }
}

export async function logout() {
    await signOut({ redirectTo: "/login" });
}
