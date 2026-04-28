"use client";

import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { useIsMobile } from "@/hooks/use-mobile";
import { format, isSameDay } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "sonner";
import {
    createReservationAdmin,
    IReservationAdmin,
} from "@/actions/reservation";
import { OpeningHoursDTO } from "@/actions/openingHours";
import { IconAlertTriangle, IconCalendar } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { ZoneClosureDTO } from "@/actions/zoneClosure";
import { getTimeSlots } from "@/lib/utils/getTimeSlots";

function generateFallbackSlots(interval: number): string[] {
    const slots: string[] = [];
    for (let h = 8; h < 24; h++) {
        for (let m = 0; m < 60; m += interval) {
            slots.push(
                `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
            );
        }
    }
    return slots;
}

function FormContent({
    onCreated,
    onClose,
    defaultDate,
    openingHours,
    slotInterval = 30,
    reservations,
    maxCoversPerSlot,
    zoneClosures = [],
}: {
    onCreated: (r: IReservationAdmin) => void;
    onClose: () => void;
    defaultDate?: Date;
    openingHours: OpeningHoursDTO[];
    slotInterval?: 15 | 30 | 60;
    reservations: IReservationAdmin[];
    maxCoversPerSlot: number;
    zoneClosures?: ZoneClosureDTO[];
}) {
    const [date, setDate] = useState<Date>(defaultDate ?? new Date());
    const [calendarOpen, setCalendarOpen] = useState(false);
    const [time, setTime] = useState("");
    const [guests, setGuests] = useState("2");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    // Couverts réservés par créneau : "yyyy-MM-dd|HH:mm" → nombre
    const coversPerSlot = useMemo(() => {
        const map = new Map<string, number>();
        for (const r of reservations) {
            if (!["confirmed", "pending_confirm"].includes(r.status)) continue;
            const dateStr = format(new Date(r.date), "yyyy-MM-dd");
            const key = `${dateStr}|${r.time}`;
            map.set(key, (map.get(key) ?? 0) + r.guests);
        }
        return map;
    }, [reservations]);

    // Jours complets (tous les créneaux du jour >= maxCoversPerSlot)
    const fullyBookedDates = useMemo(() => {
        const allDateStrs = new Set(
            Array.from(coversPerSlot.keys()).map((k) => k.split("|")[0])
        );
        const result: Date[] = [];
        for (const dateStr of allDateStrs) {
            const d = new Date(dateStr + "T12:00:00");
            const daySlots = getTimeSlots(d, openingHours, slotInterval);
            if (daySlots.length === 0) continue;
            const allFull = daySlots.every(
                (s) =>
                    (coversPerSlot.get(`${dateStr}|${s}`) ?? 0) >=
                    maxCoversPerSlot
            );
            if (allFull) result.push(d);
        }
        return result;
    }, [coversPerSlot, openingHours, slotInterval, maxCoversPerSlot]);

    // Jours fermés selon les horaires d'ouverture
    const closedDayMatcher = useMemo(
        () => ({
            dayOfWeek: openingHours
                .filter((h) => h.isClosed)
                .map((h) => h.dayOfWeek as 0 | 1 | 2 | 3 | 4 | 5 | 6),
        }),
        [openingHours]
    );

    const closedSpecificDates = useMemo(
        () =>
            (zoneClosures ?? [])
                .filter((c) => c.zoneId === null && c.slotRanges.length === 0)
                .map((c) => {
                    const d = new Date(c.date);
                    d.setHours(12, 0, 0, 0);
                    return d;
                }),
        [zoneClosures]
    );

    const rawSlots = useMemo(
        () => getTimeSlots(date, openingHours, slotInterval),
        [date, openingHours, slotInterval]
    );
    const isClosed = rawSlots.length === 0;
    const slots = isClosed ? generateFallbackSlots(slotInterval) : rawSlots;

    // Statut par créneau pour le jour sélectionné
    const dateStr = format(date, "yyyy-MM-dd");

    function getSlotStatus(
        slot: string
    ): "full" | "closed" | "outside" | "normal" {
        const covers = coversPerSlot.get(`${dateStr}|${slot}`) ?? 0;
        if (covers >= maxCoversPerSlot) return "full";

        const isCoveredByClosure = (zoneClosures ?? []).some((c) => {
            if (c.zoneId !== null) return false;
            if (!isSameDay(new Date(c.date), date)) return false;
            if (c.slotRanges.length === 0) return true;
            return c.slotRanges.some((r) => r.from <= slot && slot < r.to);
        });
        if (isCoveredByClosure) return "closed";

        if (isClosed) return "outside";
        return "normal";
    }

    useEffect(() => {
        setTime(slots[0] ?? "");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [date]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (
            !time ||
            !firstName.trim() ||
            !lastName.trim() ||
            !phone.trim() ||
            !email.trim()
        ) {
            toast.error("Veuillez remplir tous les champs obligatoires.");
            return;
        }
        setLoading(true);
        const result = await createReservationAdmin({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            date: format(date, "yyyy-MM-dd"),
            time,
            guests: Math.max(1, parseInt(guests) || 1),
            message: message.trim() || undefined,
        });
        setLoading(false);
        if (!result.success) {
            toast.error(result.error);
            return;
        }
        toast.success("Réservation créée.");
        onCreated(result.reservation);
        onClose();
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 p-4 overflow-y-auto"
        >
            {/* Date / Heure / Couverts */}
            <div className="flex gap-3 flex-wrap">
                <div className="flex flex-col gap-1.5 flex-1 min-w-[140px]">
                    <Label>
                        Date <span className="text-destructive">*</span>
                    </Label>
                    <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                className="w-full justify-start gap-2 font-normal"
                            >
                                <IconCalendar size={14} />
                                {format(date, "d MMM yyyy", { locale: fr })}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={(d) => {
                                    if (d) {
                                        setDate(d);
                                        setCalendarOpen(false);
                                    }
                                }}
                                locale={fr}
                                initialFocus
                                modifiers={{
                                    closed: closedDayMatcher,
                                    blocked: closedSpecificDates,
                                    full: fullyBookedDates,
                                }}
                                modifiersClassNames={{
                                    closed: "opacity-40 text-muted-foreground",
                                    blocked: "opacity-40 text-muted-foreground",
                                    full: "text-red-500 font-semibold",
                                }}
                            />
                        </PopoverContent>
                    </Popover>
                    {isClosed && (
                        <span className="flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400">
                            <IconAlertTriangle size={12} />
                            Restaurant fermé ce jour
                        </span>
                    )}
                </div>

                <div className="flex flex-col gap-1.5 w-32">
                    <Label>
                        Heure <span className="text-destructive">*</span>
                    </Label>
                    <Select value={time} onValueChange={setTime}>
                        <SelectTrigger>
                            <SelectValue placeholder="--:--" />
                        </SelectTrigger>
                        <SelectContent>
                            {slots.map((s) => {
                                const status = getSlotStatus(s);
                                return (
                                    <SelectItem
                                        key={s}
                                        value={s}
                                        className={cn(
                                            status === "full" && "text-red-500",
                                            (status === "closed" ||
                                                status === "outside") &&
                                                "text-muted-foreground"
                                        )}
                                    >
                                        <span className="flex items-center gap-2">
                                            {s}
                                            {status === "full" && (
                                                <span className="text-[10px] text-red-400 border border-red-300 dark:border-red-700 rounded px-1 leading-tight">
                                                    complet
                                                </span>
                                            )}
                                            {status === "closed" && (
                                                <span className="text-[10px] text-muted-foreground border border-border rounded px-1 leading-tight">
                                                    fermé
                                                </span>
                                            )}
                                            {status === "outside" && (
                                                <span className="text-[10px] text-muted-foreground border border-border rounded px-1 leading-tight">
                                                    hors horaires
                                                </span>
                                            )}
                                        </span>
                                    </SelectItem>
                                );
                            })}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex flex-col gap-1.5 w-24">
                    <Label>
                        Couverts <span className="text-destructive">*</span>
                    </Label>
                    <Input
                        type="number"
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                    />
                </div>
            </div>

            {/* Prénom / Nom */}
            <div className="flex gap-3">
                <div className="flex flex-col gap-1.5 flex-1">
                    <Label htmlFor="adm-firstName">
                        Prénom <span className="text-destructive">*</span>
                    </Label>
                    <Input
                        id="adm-firstName"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                    />
                </div>
                <div className="flex flex-col gap-1.5 flex-1">
                    <Label htmlFor="adm-lastName">
                        Nom <span className="text-destructive">*</span>
                    </Label>
                    <Input
                        id="adm-lastName"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                    />
                </div>
            </div>

            {/* Téléphone / Email */}
            <div className="flex gap-3">
                <div className="flex flex-col gap-1.5 flex-1">
                    <Label htmlFor="adm-phone">
                        Téléphone <span className="text-destructive">*</span>
                    </Label>
                    <Input
                        id="adm-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                    />
                </div>
                <div className="flex flex-col gap-1.5 flex-1">
                    <Label htmlFor="adm-email">
                        Email <span className="text-destructive">*</span>
                    </Label>
                    <Input
                        id="adm-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
            </div>

            {/* Message */}
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="adm-message">
                    Message{" "}
                    <span className="text-muted-foreground text-xs">
                        (optionnel)
                    </span>
                </Label>
                <Textarea
                    id="adm-message"
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                />
            </div>

            <div className="flex justify-end gap-2 pt-2">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    disabled={loading}
                >
                    Annuler
                </Button>
                <Button type="submit" disabled={loading}>
                    {loading ? "Création..." : "Créer la réservation"}
                </Button>
            </div>
        </form>
    );
}

export default function CreateReservationDialog({
    open,
    onOpenChange,
    onCreated,
    defaultDate,
    openingHours,
    slotInterval = 30,
    reservations,
    maxCoversPerSlot,
    zoneClosures,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreated: (reservation: IReservationAdmin) => void;
    defaultDate?: Date;
    openingHours: OpeningHoursDTO[];
    slotInterval?: 15 | 30 | 60;
    reservations: IReservationAdmin[];
    maxCoversPerSlot: number;
    zoneClosures?: ZoneClosureDTO[];
}) {
    const isMobile = useIsMobile();

    if (isMobile) {
        return (
            <Drawer open={open} onOpenChange={onOpenChange}>
                <DrawerContent>
                    <DrawerHeader>
                        <DrawerTitle>Nouvelle réservation</DrawerTitle>
                    </DrawerHeader>
                    <FormContent
                        onCreated={onCreated}
                        onClose={() => onOpenChange(false)}
                        defaultDate={defaultDate}
                        openingHours={openingHours}
                        slotInterval={slotInterval}
                        reservations={reservations}
                        maxCoversPerSlot={maxCoversPerSlot}
                        zoneClosures={zoneClosures}
                    />
                </DrawerContent>
            </Drawer>
        );
    }

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="sm:max-w-md">
                <SheetHeader>
                    <SheetTitle>Nouvelle réservation</SheetTitle>
                </SheetHeader>
                <FormContent
                    onCreated={onCreated}
                    onClose={() => onOpenChange(false)}
                    defaultDate={defaultDate}
                    openingHours={openingHours}
                    slotInterval={slotInterval}
                    reservations={reservations}
                    maxCoversPerSlot={maxCoversPerSlot}
                    zoneClosures={zoneClosures}
                />
            </SheetContent>
        </Sheet>
    );
}
