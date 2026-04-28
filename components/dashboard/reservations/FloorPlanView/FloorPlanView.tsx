"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { isSameDay, format, addDays, subDays } from "date-fns";
import { fr } from "date-fns/locale";
import { ZoneDTO } from "@/actions/zone";
import { TableDTO } from "@/actions/table";
import {
    IReservationAdmin,
    assignTablesToReservation,
} from "@/actions/reservation";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    IconAlertTriangle,
    IconBuildingStore,
    IconCalendar,
    IconChevronLeft,
    IconChevronRight,
    IconInfoCircle,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import ReservationDetail from "../ReservationDetail";

import { IconLock, IconLockOpen } from "@tabler/icons-react";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { BlockedSlotDTO, toggleFloorPlanBlock } from "@/actions/blockedSlot";
import { OpeningHoursDTO } from "@/actions/openingHours";
import { ZoneClosureDTO } from "@/actions/zoneClosure";
import Link from "next/link";
import { toggleFloorPlanBlockService } from "@/actions/blockedSlot";
import { ServiceTimeline } from "./FloorPlanServiceTimeline";
import { ReadOnlyGrid } from "./FloorPlanGrid";
import CreateReservationDialog from "../CreateReservationDialog";

function timeToMinutes(time: string): number {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
}

function LegendItem({ color, label }: { color: string; label: string }) {
    return (
        <div className="flex items-center gap-1.5">
            <div className={cn("w-3 h-3 rounded-sm border", color)} />
            <span className="text-xs text-muted-foreground">{label}</span>
        </div>
    );
}

export default function FloorPlanView({
    reservations,
    zones,
    tablesByZone,
    tableDuration = 90,
    blockedSlots = [],
    openingHours = [],
    zoneClosures = [],
    initialDate,
    slotInterval = 30,
    maxCoversPerSlot = 20,
}: {
    reservations: IReservationAdmin[];
    zones: ZoneDTO[];
    tablesByZone: Record<string, TableDTO[]>;
    tableDuration?: number;
    blockedSlots?: BlockedSlotDTO[];
    openingHours?: OpeningHoursDTO[];
    zoneClosures?: ZoneClosureDTO[];
    initialDate?: Date;
    slotInterval?: 15 | 30 | 60;
    maxCoversPerSlot?: number;
}) {
    const router = useRouter();
    const [localReservations, setLocalReservations] =
        useState<IReservationAdmin[]>(reservations);
    const [selectedDate, setSelectedDate] = useState<Date>(() => {
        if (initialDate) return initialDate;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return today;
    });
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [activeZoneId, setActiveZoneId] = useState(zones[0]?._id ?? "");
    const [selectedReservation, setSelectedReservation] =
        useState<IReservationAdmin | null>(null);
    const [assigningReservation, setAssigningReservation] =
        useState<IReservationAdmin | null>(null);
    const [pendingTableIds, setPendingTableIds] = useState<string[]>([]);
    const [isAssigning, setIsAssigning] = useState(false);
    const [localBlockedSlots, setLocalBlockedSlots] =
        useState<BlockedSlotDTO[]>(blockedSlots);
    const [localZoneClosures, setLocalZoneClosures] =
        useState<ZoneClosureDTO[]>(zoneClosures);
    const [isTogglingBlock, setIsTogglingBlock] = useState(false);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);

    // Sync quand le parent se rafraîchit
    useEffect(() => {
        setLocalReservations(reservations);
    }, [reservations]);

    const slotsForDate = useMemo(() => {
        // Collecte les heures de départ uniquement (points de navigation)
        const startingTimes = new Set<string>();
        localReservations
            .filter(
                (r) =>
                    isSameDay(new Date(r.date), selectedDate) &&
                    ["pending_confirm", "confirmed", "pending_email"].includes(
                        r.status
                    )
            )
            .forEach((r) => startingTimes.add(r.time));

        // Pour chaque heure de départ, calcule les couverts ACTIFS à ce moment
        return Array.from(startingTimes)
            .sort()
            .map((slotTime) => {
                const slotMin = timeToMinutes(slotTime);
                const activeCovers = localReservations
                    .filter((r) => {
                        if (!isSameDay(new Date(r.date), selectedDate))
                            return false;
                        if (r.status !== "confirmed") return false;
                        const resMin = timeToMinutes(r.time);
                        return (
                            resMin <= slotMin &&
                            slotMin < resMin + tableDuration
                        );
                    })
                    .reduce((sum, r) => sum + r.guests, 0);
                return [slotTime, activeCovers] as [string, number];
            });
    }, [localReservations, selectedDate, tableDuration]);

    useEffect(() => {
        if (slotsForDate.length > 0) {
            const currentExists = slotsForDate.some(
                ([t]) => t === selectedTime
            );
            if (!currentExists) setSelectedTime(slotsForDate[0][0]);
        } else {
            setSelectedTime(null);
        }
    }, [slotsForDate]);

    // Sync URL quand la date change
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        params.set("date", format(selectedDate, "yyyy-MM-dd"));
        params.set("view", "floorplan");
        window.history.replaceState(null, "", `?${params.toString()}`);
    }, [selectedDate]);

    // Reset assignation quand le créneau ou la date change
    useEffect(() => {
        setPendingTableIds([]);
        setAssigningReservation((prev) => {
            if (prev && prev.time === selectedTime) return prev;
            return null;
        });
    }, [selectedDate, selectedTime]);

    const slotReservations = useMemo(
        () =>
            localReservations.filter((r) => {
                if (!isSameDay(new Date(r.date), selectedDate)) return false;
                if (!selectedTime) return false;
                const resMin = timeToMinutes(r.time);
                const queryMin = timeToMinutes(selectedTime);
                // La réservation occupe la table de resMin à resMin + tableDuration
                return resMin <= queryMin && queryMin < resMin + tableDuration;
            }),
        [localReservations, selectedDate, selectedTime, tableDuration]
    );

    useEffect(() => {
        setLocalBlockedSlots(blockedSlots);
    }, [blockedSlots]);
    useEffect(() => {
        setLocalZoneClosures(zoneClosures);
    }, [zoneClosures]);

    const tableReservationMap = useMemo(() => {
        const map: Record<string, IReservationAdmin> = {};
        for (const r of slotReservations) {
            if (
                r.tableIds.length > 0 &&
                ["pending_confirm", "confirmed", "pending_email"].includes(
                    r.status
                )
            ) {
                for (const tableId of r.tableIds) {
                    map[tableId] = r;
                }
            }
        }
        return map;
    }, [slotReservations]);

    const effectiveTableReservationMap = useMemo(() => {
        if (!assigningReservation) return tableReservationMap;
        const map = { ...tableReservationMap };
        for (const tableId of assigningReservation.tableIds) {
            delete map[tableId];
        }
        return map;
    }, [tableReservationMap, assigningReservation]);

    const unassignedForDate = useMemo(
        () =>
            localReservations.filter(
                (r) =>
                    isSameDay(new Date(r.date), selectedDate) &&
                    r.tableIds.length === 0 &&
                    ["pending_confirm", "confirmed"].includes(r.status)
            ),
        [localReservations, selectedDate]
    );

    const upcomingUnassignedDates = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const dateMap = new Map<string, number>();

        localReservations
            .filter(
                (r) =>
                    r.tableIds.length === 0 &&
                    ["pending_confirm", "confirmed"].includes(r.status) &&
                    new Date(r.date) >= today
            )
            .forEach((r) => {
                const key = format(new Date(r.date), "yyyy-MM-dd");
                dateMap.set(key, (dateMap.get(key) ?? 0) + 1);
            });

        return Array.from(dateMap.entries())
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([dateStr, count]) => ({ dateStr, count }));
    }, [localReservations]);

    // Feature 1 : plan bloqué pour ce créneau ?
    const isFloorPlanBlocked = useMemo(() => {
        if (!selectedTime) return false;
        return localBlockedSlots.some(
            (s) =>
                s.type === "slot" &&
                s.blockType === "floor_plan_only" &&
                isSameDay(new Date(s.date), selectedDate) &&
                s.time === selectedTime
        );
    }, [localBlockedSlots, selectedDate, selectedTime]);

    // Feature 2 : fermeture de zone active ?
    const getZoneClosureAtTime = (zoneId: string) => {
        const closure = localZoneClosures.find(
            (c) =>
                c.zoneId === zoneId && isSameDay(new Date(c.date), selectedDate)
        );
        if (!closure) return undefined;
        if (closure.slotRanges.length === 0) return closure;
        if (
            selectedTime &&
            closure.slotRanges.some(
                (r) => r.from <= selectedTime && selectedTime < r.to
            )
        )
            return closure;
        return undefined;
    };

    const restaurantClosure = useMemo(
        () =>
            localZoneClosures.find(
                (c) =>
                    c.zoneId === null &&
                    isSameDay(new Date(c.date), selectedDate)
            ),
        [localZoneClosures, selectedDate]
    );

    // Fermeture active pour le créneau sélectionné (pour la bannière grille)
    const activeZoneClosure = useMemo(() => {
        if (selectedTime) return getZoneClosureAtTime(activeZoneId);
        // Sans créneau, on retourne toute fermeture pour la date
        return localZoneClosures.find(
            (c) =>
                c.zoneId === activeZoneId &&
                isSameDay(new Date(c.date), selectedDate)
        );
    }, [localZoneClosures, activeZoneId, selectedDate, selectedTime]);

    const serviceRanges = useMemo(() => {
        const dow = selectedDate.getDay();
        const dayConfig = openingHours.find((h) => h.dayOfWeek === dow);
        if (!dayConfig) return [];
        return dayConfig.bookableSlots.length > 0
            ? dayConfig.bookableSlots
            : dayConfig.openingRanges;
    }, [selectedDate, openingHours]);

    // Fermeture pour les badges d'onglet (indépendant du créneau)
    const getZoneClosureForDate = (zoneId: string) =>
        localZoneClosures.find(
            (c) =>
                c.zoneId === zoneId && isSameDay(new Date(c.date), selectedDate)
        );

    // Capacité cumulée des tables sélectionnées
    const allTables = useMemo(
        () => Object.values(tablesByZone).flat(),
        [tablesByZone]
    );

    const pendingCapacity = useMemo(
        () =>
            pendingTableIds.reduce((sum, id) => {
                const t = allTables.find((t) => t._id === id);
                return sum + (t?.maxCapacity ?? 0);
            }, 0),
        [pendingTableIds, allTables]
    );

    function handleToggleTable(tableId: string) {
        // En mode assignation, ne pas permettre de toggle une table occupée
        if (effectiveTableReservationMap[tableId]) return;
        setPendingTableIds((prev) =>
            prev.includes(tableId)
                ? prev.filter((id) => id !== tableId)
                : [...prev, tableId]
        );
    }

    function handleStartAssign(reservation: IReservationAdmin) {
        setSelectedTime(reservation.time);
        // Délai pour laisser le reset du useEffect passer avant de setter l'assignation
        setTimeout(() => {
            setAssigningReservation(reservation);
            setPendingTableIds([]);
        }, 0);
    }

    function handleCancelAssign() {
        setAssigningReservation(null);
        setPendingTableIds([]);
    }

    async function handleConfirmAssign() {
        if (
            !assigningReservation ||
            pendingTableIds.length === 0 ||
            isAssigning
        )
            return;
        setIsAssigning(true);

        const newTableIds = [...pendingTableIds];

        // Optimistic update
        setLocalReservations((prev) =>
            prev.map((r) =>
                r._id === assigningReservation._id
                    ? { ...r, tableIds: newTableIds }
                    : r
            )
        );
        setAssigningReservation(null);
        setPendingTableIds([]);

        const result = await assignTablesToReservation(
            assigningReservation._id,
            newTableIds
        );
        if (result.success) {
            toast.success(
                newTableIds.length > 1
                    ? `Fusion de ${newTableIds.length} tables assignée avec succès.`
                    : "Table assignée avec succès."
            );
            router.refresh();
        } else {
            toast.error(result.error ?? "Erreur lors de l'assignation.");
            setLocalReservations(reservations);
        }
        setIsAssigning(false);
    }

    async function handleToggleServiceBlock(timeFrom: string, timeTo: string) {
        if (isTogglingBlock) return;
        setIsTogglingBlock(true);

        const blocked = isServiceBlocked(timeFrom, timeTo);

        if (blocked) {
            setLocalBlockedSlots((prev) =>
                prev.filter(
                    (s) =>
                        !(
                            s.blockType === "floor_plan_only" &&
                            isSameDay(new Date(s.date), selectedDate) &&
                            s.timeFrom === timeFrom &&
                            s.timeTo === timeTo
                        )
                )
            );
        } else {
            setLocalBlockedSlots((prev) => [
                ...prev,
                {
                    _id: `temp_${Date.now()}`,
                    type: "slot",
                    blockType: "floor_plan_only",
                    date: selectedDate.toISOString(),
                    timeFrom,
                    timeTo,
                },
            ]);
        }

        const result = await toggleFloorPlanBlockService(
            format(selectedDate, "yyyy-MM-dd"),
            timeFrom,
            timeTo
        );

        if (!result.success) {
            toast.error(result.error ?? "Erreur");
            setLocalBlockedSlots(blockedSlots);
        }
        setIsTogglingBlock(false);
    }

    function isServiceBlocked(timeFrom: string, timeTo: string): boolean {
        return localBlockedSlots.some(
            (s) =>
                s.blockType === "floor_plan_only" &&
                isSameDay(new Date(s.date), selectedDate) &&
                s.timeFrom === timeFrom &&
                s.timeTo === timeTo
        );
    }

    const activeZone = zones.find((z) => z._id === activeZoneId);
    const activeTables = tablesByZone[activeZoneId] ?? [];
    const isToday = isSameDay(selectedDate, new Date());
    const guests = assigningReservation?.guests ?? 0;
    const capacityOk = pendingCapacity >= guests;

    return (
        <div className="flex flex-col gap-3 p-4 lg:p-6 flex-1 min-h-0">
            {/* Toolbar : date + badge sans table + blocage + légende */}
            <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1">
                    <Button
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 shrink-0"
                        onClick={() => setSelectedDate((d) => subDays(d, 1))}
                    >
                        <IconChevronLeft size={14} />
                    </Button>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                className="w-36 justify-start gap-2 font-normal"
                            >
                                <IconCalendar size={14} />
                                {format(selectedDate, "d MMM yyyy", {
                                    locale: fr,
                                })}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={(d) => d && setSelectedDate(d)}
                                locale={fr}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                    <Button
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 shrink-0"
                        onClick={() => setSelectedDate((d) => addDays(d, 1))}
                    >
                        <IconChevronRight size={14} />
                    </Button>
                    <Button
                        variant={isToday ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedDate(new Date())}
                    >
                        Aujourd'hui
                    </Button>

                    {/* Badge sans table du jour */}
                    {unassignedForDate.length > 0 && !assigningReservation && (
                        <Popover>
                            <PopoverTrigger asChild>
                                <button className="flex items-center gap-1 px-2 py-1 rounded-md border border-orange-300 dark:border-orange-700 bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300 text-xs font-medium hover:bg-orange-100 dark:hover:bg-orange-950/50 transition-colors">
                                    <IconAlertTriangle size={12} />
                                    {unassignedForDate.length} sans table
                                    <IconChevronRight
                                        size={12}
                                        className="opacity-60"
                                    />
                                </button>
                            </PopoverTrigger>
                            <PopoverContent align="start" className="w-72 p-3">
                                <div className="flex flex-col gap-1.5">
                                    <span className="text-[11px] text-muted-foreground font-medium mb-1">
                                        {format(selectedDate, "EEEE d MMMM", {
                                            locale: fr,
                                        })}
                                    </span>
                                    {unassignedForDate.map((r) => (
                                        <button
                                            key={r._id}
                                            type="button"
                                            onClick={() => handleStartAssign(r)}
                                            className="flex items-center gap-2 px-2.5 py-1.5 rounded-md border text-sm transition-colors bg-background hover:bg-muted border-border text-foreground text-left"
                                        >
                                            <span className="font-medium">
                                                {r.firstName} {r.lastName}
                                            </span>
                                            <span className="text-muted-foreground text-xs ml-auto">
                                                {r.guests}p · {r.time}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </PopoverContent>
                        </Popover>
                    )}
                </div>

                {serviceRanges.length > 0 && (
                    <>
                        <div className="w-px h-5 bg-border shrink-0" />
                        <TooltipProvider>
                            {serviceRanges.map((range, i) => {
                                const blocked = isServiceBlocked(
                                    range.from,
                                    range.to
                                );
                                return (
                                    <Tooltip key={i} delayDuration={400}>
                                        <TooltipTrigger asChild>
                                            <Button
                                                variant={
                                                    blocked
                                                        ? "destructive"
                                                        : "outline"
                                                }
                                                size="sm"
                                                onClick={() =>
                                                    handleToggleServiceBlock(
                                                        range.from,
                                                        range.to
                                                    )
                                                }
                                                disabled={isTogglingBlock}
                                                className="gap-1.5"
                                            >
                                                {blocked ? (
                                                    <>
                                                        <IconLockOpen
                                                            size={14}
                                                        />
                                                        Réactiver le plan{" "}
                                                        {range.from}–{range.to}
                                                    </>
                                                ) : (
                                                    <>
                                                        <IconLock size={14} />
                                                        Désactiver le plan{" "}
                                                        {range.from}–{range.to}
                                                    </>
                                                )}
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent
                                            side="top"
                                            className="max-w-56 text-center"
                                        >
                                            {blocked
                                                ? "Réactiver la sélection de table pour ce service. Les réservations sans table restent possibles."
                                                : "Désactiver la sélection de table pour ce service. Les réservations sans table restent possibles."}
                                        </TooltipContent>
                                    </Tooltip>
                                );
                            })}
                        </TooltipProvider>
                    </>
                )}

                {/* <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    onClick={() => setCreateDialogOpen(true)}
                >
                    <IconPlus size={14} />
                    Nouvelle réservation
                </Button> */}

                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5 ml-auto"
                        >
                            <IconInfoCircle size={14} />
                            Légende
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-44 p-3">
                        <div className="flex flex-col gap-2">
                            <LegendItem
                                color="bg-green-500 border-green-600"
                                label="Confirmée"
                            />
                            <LegendItem
                                color="border-2 border-violet-500"
                                label="Fusion"
                            />
                            <LegendItem
                                color="bg-orange-400 border-orange-500"
                                label="En attente"
                            />
                            <LegendItem
                                color="bg-slate-400 border-slate-500"
                                label="Email non vérifié"
                            />
                            <LegendItem
                                color="bg-card border-border"
                                label="Libre"
                            />
                        </div>
                    </PopoverContent>
                </Popover>
            </div>

            {/* Bannière fermeture restaurant */}
            {restaurantClosure && (
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
                    <div className="flex items-center gap-2">
                        <IconBuildingStore size={14} className="shrink-0" />
                        <span>
                            Restaurant fermé ce jour
                            {restaurantClosure.slotRanges.length > 0
                                ? ` · ${restaurantClosure.slotRanges
                                      .map((r) => `${r.from}–${r.to}`)
                                      .join(", ")}`
                                : " (toute la journée)"}
                            {restaurantClosure.reason &&
                                ` · ${restaurantClosure.reason}`}
                        </span>
                    </div>
                    <Button
                        asChild
                        variant="ghost"
                        size="sm"
                        className="text-red-700 dark:text-red-300 h-7 px-2 shrink-0"
                    >
                        <Link href="/indisponibility">Gérer</Link>
                    </Button>
                </div>
            )}

            {/* Timeline OU barre assignation */}
            <div className="min-h-[120px] flex items-center">
                {assigningReservation ? (
                    <div className="flex items-center gap-3 px-3 py-2 min-w-3xl rounded-md bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-sm">
                        <span className="flex-1 truncate">
                            <strong>
                                {assigningReservation.firstName}{" "}
                                {assigningReservation.lastName}
                            </strong>{" "}
                            ({assigningReservation.guests}p ·{" "}
                            {assigningReservation.time}){" — "}Sélectionnez les
                            tables
                        </span>

                        {pendingTableIds.length > 0 && (
                            <span
                                className={cn(
                                    "text-xs px-2 py-0.5 rounded border shrink-0",
                                    capacityOk
                                        ? "bg-green-100 dark:bg-green-900/40 border-green-300 dark:border-green-700 text-green-700 dark:text-green-300"
                                        : "bg-amber-100 dark:bg-amber-900/40 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300"
                                )}
                            >
                                {pendingTableIds.length} table
                                {pendingTableIds.length > 1 ? "s" : ""} ·{" "}
                                {pendingCapacity}/{guests}p
                            </span>
                        )}

                        <div className="flex items-center gap-2 shrink-0">
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-7"
                                onClick={handleCancelAssign}
                            >
                                Annuler
                            </Button>
                            <Button
                                size="sm"
                                className="h-7"
                                disabled={
                                    pendingTableIds.length === 0 || isAssigning
                                }
                                onClick={handleConfirmAssign}
                            >
                                {pendingTableIds.length > 1
                                    ? `Fusion (${pendingTableIds.length})`
                                    : "Assigner"}
                            </Button>
                        </div>
                    </div>
                ) : slotsForDate.length > 0 ? (
                    <ServiceTimeline
                        serviceRanges={serviceRanges}
                        slotsForDate={slotsForDate}
                        selectedTime={selectedTime}
                        onSelectTime={setSelectedTime}
                    />
                ) : (
                    <p className="text-sm text-muted-foreground">
                        Aucune réservation ce jour.
                    </p>
                )}
            </div>

            {/* Onglets zones */}
            {/* Zones sidebar + Grille */}
            <div className="flex gap-3 flex-1 min-h-0">
                {/* Sidebar zones */}
                {zones.length > 0 && (
                    <div className="flex flex-col gap-1 shrink-0">
                        {zones.map((zone) => {
                            const closure = getZoneClosureForDate(zone._id);
                            return (
                                <button
                                    key={zone._id}
                                    onClick={() => setActiveZoneId(zone._id)}
                                    className={cn(
                                        "flex items-center gap-1.5 px-3 py-2 rounded-md border text-sm font-medium transition-colors text-left whitespace-nowrap",
                                        zone._id === activeZoneId
                                            ? "bg-primary text-primary-foreground border-primary"
                                            : "bg-background hover:bg-muted border-border text-muted-foreground",
                                        (!zone.isActive || closure) &&
                                            "opacity-60"
                                    )}
                                >
                                    {closure && (
                                        <IconLock
                                            size={12}
                                            className="shrink-0"
                                        />
                                    )}
                                    {zone.name}
                                    {!zone.isActive && (
                                        <span className="opacity-60 text-[10px]">
                                            (off)
                                        </span>
                                    )}
                                    {closure && (
                                        <span className="opacity-60 text-[10px]">
                                            (fermée)
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Grille */}
                <div className="flex-1 min-h-0 flex flex-col gap-2">
                    {activeZone ? (
                        <>
                            {activeZoneClosure && (
                                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
                                    <div className="flex items-center gap-2">
                                        <IconLock
                                            size={14}
                                            className="shrink-0"
                                        />
                                        <span>
                                            Zone fermée
                                            {activeZoneClosure.slotRanges
                                                .length > 0
                                                ? " pour ce service"
                                                : " toute la journée"}
                                            {activeZoneClosure.reason &&
                                                ` · ${activeZoneClosure.reason}`}
                                        </span>
                                    </div>
                                    <Button
                                        asChild
                                        variant="ghost"
                                        size="sm"
                                        className="text-red-700 dark:text-red-300 h-7 px-2 shrink-0"
                                    >
                                        <Link href="/indisponibility">
                                            Gérer
                                        </Link>
                                    </Button>
                                </div>
                            )}
                            <div className="flex-1 overflow-auto">
                                <ReadOnlyGrid
                                    zone={activeZone}
                                    tables={activeTables}
                                    tableReservationMap={
                                        effectiveTableReservationMap
                                    }
                                    onSelectReservation={setSelectedReservation}
                                    isAssignMode={!!assigningReservation}
                                    selectedTableIds={pendingTableIds}
                                    onToggleTable={handleToggleTable}
                                    originalTableIds={
                                        assigningReservation?.tableIds ?? []
                                    }
                                />
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
                            Aucune zone configurée.
                        </div>
                    )}
                </div>
            </div>

            <ReservationDetail
                selected={selectedReservation}
                setSelected={setSelectedReservation}
                onReassign={handleStartAssign}
            />

            {/* <CreateReservationDialog
                open={createDialogOpen}
                onOpenChange={setCreateDialogOpen}
                onCreated={(r: any) => {
                    setLocalReservations((prev) => [...prev, r]);
                    router.refresh();
                }}
                defaultDate={selectedDate}
                openingHours={openingHours}
                slotInterval={slotInterval}
                reservations={localReservations}
                maxCoversPerSlot={maxCoversPerSlot}
                zoneClosures={localZoneClosures}
            /> */}
        </div>
    );
}
