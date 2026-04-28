import { getTimeSlots } from "./getTimeSlots";
import { OpeningHoursDTO } from "@/app/actions/openingHours";

const mockOpeningHours: OpeningHoursDTO[] = [
    {
        dayOfWeek: 1,
        isClosed: false,
        openFrom: "08:00",
        openTo: "19:00",
        bookableSlots: [],
    },
    {
        dayOfWeek: 2,
        isClosed: false,
        openFrom: "08:00",
        openTo: "19:00",
        bookableSlots: [],
    },
    {
        dayOfWeek: 3,
        isClosed: false,
        openFrom: "08:00",
        openTo: "19:00",
        bookableSlots: [],
    },
    {
        dayOfWeek: 4,
        isClosed: false,
        openFrom: "08:00",
        openTo: "19:00",
        bookableSlots: [],
    },
    {
        dayOfWeek: 5,
        isClosed: false,
        openFrom: "08:00",
        openTo: "21:00",
        bookableSlots: [],
    },
    {
        dayOfWeek: 6,
        isClosed: false,
        openFrom: "08:00",
        openTo: "18:00",
        bookableSlots: [],
    },
    {
        dayOfWeek: 0,
        isClosed: true,
        openFrom: "08:00",
        openTo: "19:00",
        bookableSlots: [],
    },
];

describe("getTimeSlots", () => {
    it("retourne les créneaux de 8h à 19h du lundi au jeudi", () => {
        const lundi = new Date("2026-03-23");
        const slots = getTimeSlots(lundi, mockOpeningHours);

        expect(slots[0]).toBe("08:00");
        expect(slots[slots.length - 1]).toBe("18:30");
        expect(slots).toHaveLength(22);
    });

    it("retourne les créneaux jusqu'à 20h30 le vendredi", () => {
        const vendredi = new Date("2026-03-27");
        const slots = getTimeSlots(vendredi, mockOpeningHours);

        expect(slots[0]).toBe("08:00");
        expect(slots[slots.length - 1]).toBe("20:30");
        expect(slots).toHaveLength(26);
    });

    it("retourne les créneaux jusqu'à 17h30 le samedi", () => {
        const samedi = new Date("2026-03-28");
        const slots = getTimeSlots(samedi, mockOpeningHours);

        expect(slots[0]).toBe("08:00");
        expect(slots[slots.length - 1]).toBe("17:30");
        expect(slots).toHaveLength(20);
    });

    it("retourne un tableau vide le dimanche", () => {
        const dimanche = new Date("2026-03-29");
        const slots = getTimeSlots(dimanche, mockOpeningHours);

        expect(slots).toHaveLength(0);
    });

    it("retourne uniquement les plages réservables si définies", () => {
        const hoursWithSlots: OpeningHoursDTO[] = [
            ...mockOpeningHours.filter((h) => h.dayOfWeek !== 1),
            {
                dayOfWeek: 1,
                isClosed: false,
                openFrom: "08:00",
                openTo: "22:00",
                bookableSlots: [
                    { from: "12:00", to: "14:00" },
                    { from: "19:00", to: "21:00" },
                ],
            },
        ];

        const lundi = new Date("2026-03-23");
        const slots = getTimeSlots(lundi, hoursWithSlots);

        expect(slots).toContain("12:00");
        expect(slots).toContain("13:30");
        expect(slots).toContain("19:00");
        expect(slots).toContain("20:30");
        expect(slots).not.toContain("11:30");
        expect(slots).not.toContain("14:00");
        expect(slots).not.toContain("18:30");
        expect(slots).not.toContain("21:00");
        expect(slots).toHaveLength(8); // 4 créneaux midi + 4 créneaux soir
    });

    it("retourne un tableau vide si le jour est fermé", () => {
        const hoursWithClosed: OpeningHoursDTO[] = [
            ...mockOpeningHours.filter((h) => h.dayOfWeek !== 1),
            {
                dayOfWeek: 1,
                isClosed: true,
                openFrom: "08:00",
                openTo: "19:00",
                bookableSlots: [],
            },
        ];

        const lundi = new Date("2026-03-23");
        const slots = getTimeSlots(lundi, hoursWithClosed);

        expect(slots).toHaveLength(0);
    });
});
