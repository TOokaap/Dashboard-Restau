import { verifyReservationEmail } from "./reservation";

jest.mock("@/lib/resend", () => ({
    resend: {
        emails: {
            send: jest.fn().mockResolvedValue({ id: "mock-email-id" }),
        },
    },
}));

// Mock connectDB
jest.mock("@/lib/mongogb", () => ({
    __esModule: true,
    default: jest.fn().mockResolvedValue(undefined),
}));

// Mock sendAdminNotification
jest.mock("@/lib/emails/send-admin-notification", () => ({
    sendAdminNotification: jest.fn().mockResolvedValue(undefined),
}));

// Mock du modèle Reservation
jest.mock("@/lib/models/reservation.schema", () => ({
    __esModule: true,
    default: {
        findOne: jest.fn(),
    },
}));

import Reservation from "@/lib/models/reservation.schema";
import { sendAdminNotification } from "@/lib/emails/send-admin-notification";

// Réservation fictive réutilisable
const mockReservation = {
    _id: "123",
    firstName: "Thomas",
    lastName: "Martin",
    email: "thomas@gmail.com",
    status: "pending_email",
    emailToken: "valid-token",
    emailTokenExpiresAt: new Date(Date.now() + 3600000), // expire dans 1h
    emailVerifiedAt: null,
    save: jest.fn().mockResolvedValue(undefined),
};

describe("verifyReservationEmail", () => {
    beforeEach(() => {
        jest.clearAllMocks(); // remet les mocks à zéro entre chaque test
        jest.spyOn(console, "error").mockImplementation(() => {});
    });

    it("retourne succès si le token est valide", async () => {
        (Reservation.findOne as jest.Mock).mockResolvedValue(mockReservation);

        const result = await verifyReservationEmail("valid-token");

        expect(result.success).toBe(true);
        expect(mockReservation.status).toBe("pending_confirm");
        expect(mockReservation.save).toHaveBeenCalledTimes(1);
        expect(sendAdminNotification).toHaveBeenCalledTimes(1);
    });

    it("retourne une erreur si le token est invalide ou expiré", async () => {
        (Reservation.findOne as jest.Mock).mockResolvedValue(null);

        const result = await verifyReservationEmail("invalid-token");

        expect(result.success).toBe(false);
        expect(result.error).toBe("Lien invalide ou expiré.");
        expect(mockReservation.save).not.toHaveBeenCalled();
        expect(sendAdminNotification).not.toHaveBeenCalled();
    });

    it("retourne une erreur si une exception est levée", async () => {
        (Reservation.findOne as jest.Mock).mockRejectedValue(
            new Error("DB error")
        );

        const result = await verifyReservationEmail("valid-token");

        expect(result.success).toBe(false);
        expect(result.error).toBe("Une erreur est survenue.");
    });

    it("ne notifie pas l'admin si le token est invalide", async () => {
        (Reservation.findOne as jest.Mock).mockResolvedValue(null);

        await verifyReservationEmail("invalid-token");

        expect(sendAdminNotification).not.toHaveBeenCalled();
    });
});
