"use client";

import { useState, useMemo, useEffect } from "react";
import { format, isSameDay } from "date-fns";
import { fr } from "date-fns/locale";
import { useRouter } from "next/navigation";
import { ZoneDTO } from "@/actions/zone";
import {
    ZoneClosureDTO,
    SlotRangeDTO,
    upsertZoneClosure,
    upsertZoneClosureRange,
    deleteZoneClosure,
} from "@/actions/zoneClosure";
import { OpeningHoursDTO } from "@/actions/openingHours";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import type { DateRange } from "react-day-picker";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
    IconCalendar,
    IconLock,
    IconTrash,
    IconBuildingStore,
} from "@tabler/icons-react";
import { deleteZoneClosureRange } from "@/actions/zoneClosure";

const ALL_RESTAURANT = "__all__";

type Mode = "single" | "range";

export default function ZoneClosureManager({
    zones,
    initialClosures,
    openingHours,
    floorPlanEnabled = false,
}: {
    zones: ZoneDTO[];
    initialClosures: ZoneClosureDTO[];
    openingHours: OpeningHoursDTO[];
    floorPlanEnabled?: boolean;
}) {
    const router = useRouter();
    const [closures, setClosures] = useState<ZoneClosureDTO[]>(initialClosures);
    const [mode, setMode] = useState<Mode>("single");

    // Single mode
    const [selectedZoneId, setSelectedZoneId] =
        useState<string>(ALL_RESTAURANT);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [allDay, setAllDay] = useState(true);
    const [selectedRanges, setSelectedRanges] = useState<SlotRangeDTO[]>([]);

    // Range mode
    const [dateRange, setDateRange] = useState<DateRange | undefined>();

    const [reason, setReason] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const serviceRanges = useMemo(() => {
        const dow = selectedDate.getDay();
        const dayConfig = openingHours.find((h) => h.dayOfWeek === dow);
        if (!dayConfig) return [];
        return dayConfig.bookableSlots.length > 0
            ? dayConfig.bookableSlots
            : dayConfig.openingRanges;
    }, [selectedDate, openingHours]);

    useEffect(() => {
        setClosures(initialClosures);
    }, [initialClosures]);

    function handleDateChange(date: Date | undefined) {
        if (!date) return;
        setSelectedDate(date);
        setSelectedRanges([]);
        setAllDay(true);
    }

    function toggleRange(slot: SlotRangeDTO) {
        setSelectedRanges((prev) => {
            const exists = prev.some(
                (r) => r.from === slot.from && r.to === slot.to
            );
            return exists
                ? prev.filter(
                      (r) => !(r.from === slot.from && r.to === slot.to)
                  )
                : [...prev, slot];
        });
    }

    async function handleCreate() {
        if (isSaving) return;
        setIsSaving(true);

        const zoneId =
            selectedZoneId === ALL_RESTAURANT ? null : selectedZoneId;

        if (mode === "range") {
            if (!dateRange?.from || !dateRange?.to) {
                toast.error("Sélectionnez une date de début et de fin.");
                setIsSaving(false);
                return;
            }

            const result = await upsertZoneClosureRange(
                zoneId,
                dateRange.from.toISOString(),
                dateRange.to.toISOString(),
                reason || undefined
            );

            if (result.success) {
                toast.success(
                    `Fermeture enregistrée du ${format(
                        dateRange.from!,
                        "d MMM",
                        { locale: fr }
                    )} au ${format(dateRange.to!, "d MMM yyyy", {
                        locale: fr,
                    })}.`
                );
                setReason("");
                setDateRange(undefined);
                router.refresh(); // le useEffect se chargera de sync le state
            } else {
                toast.error(result.error ?? "Une erreur est survenue.");
            }
        } else {
            const slotRanges = allDay ? [] : selectedRanges;

            const temp: ZoneClosureDTO = {
                _id: `temp_${Date.now()}`,
                zoneId,
                date: selectedDate.toISOString(),
                slotRanges,
                reason: reason || undefined,
            };

            setClosures((prev) => [
                ...prev.filter(
                    (c) =>
                        !(
                            c.zoneId === zoneId &&
                            isSameDay(new Date(c.date), selectedDate)
                        )
                ),
                temp,
            ]);

            const result = await upsertZoneClosure(
                zoneId,
                selectedDate.toISOString(),
                slotRanges,
                reason || undefined
            );

            if (result.success) {
                toast.success("Fermeture enregistrée.");
                setReason("");
                setSelectedRanges([]);
                setAllDay(true);
                router.refresh();
            } else {
                toast.error(result.error ?? "Une erreur est survenue.");
                setClosures(initialClosures);
            }
        }

        setIsSaving(false);
    }

    function getZoneName(zoneId: string | null): string {
        if (!zoneId) return "Tout le restaurant";
        return zones.find((z) => z._id === zoneId)?.name ?? "Zone inconnue";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingClosures = closures
        .filter((c) => new Date(c.date) >= today)
        .sort(
            (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        );

    const canSave =
        mode === "range"
            ? !!dateRange?.from && !!dateRange?.to
            : allDay || selectedRanges.length > 0;

    const disabledDays = (d: Date) => {
        const t = new Date();
        t.setHours(0, 0, 0, 0);
        return d < t;
    };

    //Pour les fermetures de groups
    type ClosureGroup = {
        ids: string[];
        zoneId: string | null;
        dateFrom: Date;
        dateTo: Date;
        slotRanges: SlotRangeDTO[];
        reason?: string;
    };

    function groupConsecutiveClosures(
        closures: ZoneClosureDTO[]
    ): ClosureGroup[] {
        if (closures.length === 0) return [];

        // 1. Séparer par zone
        const byZone = new Map<string, ZoneClosureDTO[]>();
        for (const closure of closures) {
            const key = closure.zoneId ?? "__all__";
            if (!byZone.has(key)) byZone.set(key, []);
            byZone.get(key)!.push(closure);
        }

        const allGroups: ClosureGroup[] = [];

        // 2. Pour chaque zone, grouper les jours consécutifs
        for (const zoneClosures of byZone.values()) {
            const sorted = [...zoneClosures].sort(
                (a, b) =>
                    new Date(a.date).getTime() - new Date(b.date).getTime()
            );

            let current: ClosureGroup | null = null;

            for (const closure of sorted) {
                const date = new Date(closure.date);
                date.setHours(0, 0, 0, 0);

                if (current) {
                    const nextDay = new Date(current.dateTo);
                    nextDay.setDate(nextDay.getDate() + 1);
                    nextDay.setHours(0, 0, 0, 0);

                    const sameReason =
                        (current.reason ?? "") === (closure.reason ?? "");
                    const sameSlots =
                        JSON.stringify(current.slotRanges) ===
                        JSON.stringify(closure.slotRanges);
                    const consecutive = isSameDay(date, nextDay);

                    if (sameReason && sameSlots && consecutive) {
                        current.dateTo = date;
                        current.ids.push(closure._id);
                        continue;
                    }

                    allGroups.push(current);
                }

                current = {
                    ids: [closure._id],
                    zoneId: closure.zoneId,
                    dateFrom: date,
                    dateTo: date,
                    slotRanges: closure.slotRanges,
                    reason: closure.reason,
                };
            }

            if (current) allGroups.push(current);
        }

        // 3. Retrier tous les groupes par date de début
        return allGroups.sort(
            (a, b) => a.dateFrom.getTime() - b.dateFrom.getTime()
        );
    }

    async function handleDeleteGroup(group: ClosureGroup) {
        setClosures((prev) => prev.filter((c) => !group.ids.includes(c._id)));

        const result = await deleteZoneClosureRange(
            group.zoneId,
            group.dateFrom.toISOString(),
            group.dateTo.toISOString()
        );

        if (result.success) {
            toast.success("Fermeture supprimée.");
            router.refresh();
        } else {
            toast.error(result.error ?? "Une erreur est survenue.");
            setClosures(initialClosures);
        }
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="border rounded-lg p-4 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium">
                        Ajouter une fermeture
                    </h3>
                    {/* Toggle mode */}
                    <div className="flex items-center gap-1 bg-muted rounded-md p-1">
                        <button
                            onClick={() => setMode("single")}
                            className={cn(
                                "text-xs px-3 py-1 rounded transition-colors",
                                mode === "single"
                                    ? "bg-background shadow text-foreground font-medium"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            Journée
                        </button>
                        <button
                            onClick={() => setMode("range")}
                            className={cn(
                                "text-xs px-3 py-1 rounded transition-colors",
                                mode === "range"
                                    ? "bg-background shadow text-foreground font-medium"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            Période
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Périmètre */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium">Périmètre</label>
                        <Select
                            value={selectedZoneId}
                            onValueChange={setSelectedZoneId}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Choisir" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL_RESTAURANT}>
                                    <span className="flex items-center gap-2">
                                        <IconBuildingStore size={14} />
                                        Tout le restaurant
                                    </span>
                                </SelectItem>
                                {floorPlanEnabled && zones.length > 0 && (
                                    <>
                                        <div className="px-2 py-1.5 text-xs text-muted-foreground font-medium">
                                            Zones
                                        </div>
                                        {zones.map((z) => (
                                            <SelectItem
                                                key={z._id}
                                                value={z._id}
                                            >
                                                {z.name}
                                                {!z.isActive && " (désactivée)"}
                                            </SelectItem>
                                        ))}
                                    </>
                                )}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Date(s) */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium">
                            {mode === "range" ? "Période" : "Date"}
                        </label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="justify-start gap-2 font-normal"
                                >
                                    <IconCalendar size={14} />
                                    {mode === "range" ? (
                                        dateRange?.from ? (
                                            dateRange.to ? (
                                                <>
                                                    {format(
                                                        dateRange.from,
                                                        "d MMM",
                                                        { locale: fr }
                                                    )}{" "}
                                                    →{" "}
                                                    {format(
                                                        dateRange.to,
                                                        "d MMM yyyy",
                                                        { locale: fr }
                                                    )}
                                                </>
                                            ) : (
                                                format(
                                                    dateRange.from,
                                                    "d MMMM yyyy",
                                                    { locale: fr }
                                                )
                                            )
                                        ) : (
                                            "Sélectionner une période"
                                        )
                                    ) : (
                                        format(selectedDate, "d MMMM yyyy", {
                                            locale: fr,
                                        })
                                    )}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent
                                className="w-auto p-0"
                                align="start"
                            >
                                {mode === "range" ? (
                                    <Calendar
                                        mode="range"
                                        selected={dateRange}
                                        onSelect={setDateRange}
                                        locale={fr}
                                        initialFocus
                                        disabled={disabledDays}
                                        numberOfMonths={2}
                                    />
                                ) : (
                                    <Calendar
                                        mode="single"
                                        selected={selectedDate}
                                        onSelect={handleDateChange}
                                        locale={fr}
                                        initialFocus
                                        disabled={disabledDays}
                                    />
                                )}
                            </PopoverContent>
                        </Popover>
                    </div>
                </div>

                {/* Périodes — uniquement en mode journée */}
                {mode === "single" &&
                    (serviceRanges.length > 0 ? (
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium">
                                Période
                            </label>
                            <div className="flex flex-col gap-2">
                                <div
                                    className={cn(
                                        "flex items-center gap-3 p-3 rounded-md border cursor-pointer hover:bg-muted transition-colors",
                                        allDay && "bg-primary/10 border-primary"
                                    )}
                                    onClick={() => {
                                        setAllDay(true);
                                        setSelectedRanges([]);
                                    }}
                                >
                                    <div
                                        className={cn(
                                            "w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0",
                                            allDay
                                                ? "border-primary"
                                                : "border-muted-foreground"
                                        )}
                                    >
                                        {allDay && (
                                            <div className="w-2 h-2 rounded-full bg-primary" />
                                        )}
                                    </div>
                                    <span className="text-sm font-medium">
                                        Toute la journée
                                    </span>
                                </div>

                                {serviceRanges.map((slot, i) => {
                                    const isChecked = selectedRanges.some(
                                        (r) =>
                                            r.from === slot.from &&
                                            r.to === slot.to
                                    );
                                    return (
                                        <div
                                            key={i}
                                            className={cn(
                                                "flex items-center gap-3 p-3 rounded-md border cursor-pointer hover:bg-muted transition-colors",
                                                !allDay &&
                                                    isChecked &&
                                                    "bg-primary/10 border-primary"
                                            )}
                                            onClick={() => {
                                                setAllDay(false);
                                                toggleRange(slot);
                                            }}
                                        >
                                            <Checkbox
                                                checked={!allDay && isChecked}
                                                onCheckedChange={() => {
                                                    setAllDay(false);
                                                    toggleRange(slot);
                                                }}
                                            />
                                            <span className="text-sm">
                                                Service {i + 1} · {slot.from} →{" "}
                                                {slot.to}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            Aucun service configuré pour ce jour — fermeture
                            toute la journée uniquement.
                        </p>
                    ))}

                {mode === "range" && (
                    <p className="text-sm text-muted-foreground">
                        Toutes les journées de la période seront fermées
                        entièrement.
                    </p>
                )}

                {/* Raison */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium">
                        Raison (optionnelle)
                    </label>
                    <Input
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Ex : vacances, travaux, événement privé..."
                    />
                </div>

                <Button
                    onClick={handleCreate}
                    disabled={!canSave || isSaving}
                    className="self-start gap-1.5"
                >
                    <IconLock size={14} />
                    Enregistrer la fermeture
                </Button>
            </div>

            {/* Liste */}
            <div className="flex flex-col gap-2">
                <h3 className="text-sm font-medium">Fermetures à venir</h3>
                {upcomingClosures.length > 0 ? (
                    groupConsecutiveClosures(upcomingClosures).map(
                        (group, i) => (
                            <div
                                key={i}
                                className="flex items-center gap-3 px-4 py-3 rounded-md border bg-card"
                            >
                                {group.zoneId === null ? (
                                    <IconBuildingStore
                                        size={14}
                                        className="text-destructive shrink-0"
                                    />
                                ) : (
                                    <IconLock
                                        size={14}
                                        className="text-muted-foreground shrink-0"
                                    />
                                )}
                                <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 min-w-0">
                                    <span
                                        className={cn(
                                            "font-medium text-sm shrink-0",
                                            group.zoneId === null &&
                                                "text-destructive"
                                        )}
                                    >
                                        {getZoneName(group.zoneId)}
                                    </span>
                                    <span className="text-sm text-muted-foreground shrink-0">
                                        {isSameDay(group.dateFrom, group.dateTo)
                                            ? format(
                                                  group.dateFrom,
                                                  "d MMMM yyyy",
                                                  { locale: fr }
                                              )
                                            : `${format(
                                                  group.dateFrom,
                                                  "d MMM",
                                                  { locale: fr }
                                              )} → ${format(
                                                  group.dateTo,
                                                  "d MMM yyyy",
                                                  { locale: fr }
                                              )}`}
                                    </span>
                                    <span className="text-sm text-muted-foreground shrink-0">
                                        {group.slotRanges.length === 0
                                            ? "Toute la journée"
                                            : group.slotRanges
                                                  .map(
                                                      (r) =>
                                                          `${r.from} → ${r.to}`
                                                  )
                                                  .join(", ")}
                                    </span>
                                    {group.reason && (
                                        <span className="text-sm text-muted-foreground italic truncate">
                                            {group.reason}
                                        </span>
                                    )}
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                                    onClick={() => handleDeleteGroup(group)}
                                >
                                    <IconTrash size={14} />
                                </Button>
                            </div>
                        )
                    )
                ) : (
                    <p className="text-sm text-muted-foreground">
                        Aucune fermeture à venir.
                    </p>
                )}
            </div>
        </div>
    );
}
