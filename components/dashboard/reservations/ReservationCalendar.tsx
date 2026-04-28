"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { Calendar, ToolbarProps, type View } from "react-big-calendar";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import "react-big-calendar/lib/css/react-big-calendar.css";
import ReservationDetail from "./ReservationDetail";
import { IReservationAdmin } from "@/actions/reservation";
import { toCalendarEvent } from "@/lib/utils/calendar/toCalendarEvent";
import { localizer } from "@/lib/utils/calendar/localizer";
import { CalendarToolbar } from "./CalendarToolbar";
import { isSameDay } from "date-fns";

import { BlockedSlotDTO } from "@/actions/blockedSlot";
import { useRouter, useSearchParams } from "next/navigation";
import { ReservationSettingsDTO } from "@/actions/reservationSettings";
import ReservationGroupDetail from "./ReservationGroupDetail";

import {
    IconAlertTriangle,
    IconCalendar,
    IconLayoutGrid,
    IconPlus,
} from "@tabler/icons-react";
import { ZoneDTO } from "@/actions/zone";
import { TableDTO } from "@/actions/table";
import FloorPlanView from "./FloorPlanView/FloorPlanView";
import { cn } from "@/lib/utils";
import { OpeningHoursDTO } from "@/actions/openingHours";
import { ZoneClosureDTO } from "@/actions/zoneClosure";
import { Button } from "@/components/ui/button";
import CreateReservationDialog from "./CreateReservationDialog";

const statusConfig: Record<
    IReservationAdmin["status"],
    { label: string; color: string }
> = {
    confirmed: { label: "Confirmée", color: "#22c55e" },
    pending_confirm: { label: "En attente de confirmation", color: "#f97316" },
    pending_email: { label: "En attente (email)", color: "#94a3b8" },
    refused: { label: "Refusée", color: "#ef4444" },
    cancelled: { label: "Annulée", color: "#6b7280" },
};

// Nouveau type pour les slots sélectionnés
export type SelectedSlot =
    | { type: "day"; date: Date }
    | { type: "slot"; date: Date; time: string };

// Helper pour formater l'heure
function roundToSlot(date: Date, slotInterval: number): string {
    const minutes = Math.floor(date.getMinutes() / slotInterval) * slotInterval;
    return `${String(date.getHours()).padStart(2, "0")}:${String(
        minutes
    ).padStart(2, "0")}`;
}

// Définis le type de tes events
export type CalendarEvent = {
    id: string;
    title: string;
    start: Date;
    end: Date;
    resource: IReservationAdmin | IReservationAdmin[] | null;
};

export function ReservationCalendar({
    reservations,
    blockedSlots,
    reservationSettings,
    zones = [],
    tablesByZone = {},
    openingHours = [],
    zoneClosures = [],
}: {
    reservations: IReservationAdmin[];
    blockedSlots: BlockedSlotDTO[];
    reservationSettings: ReservationSettingsDTO;
    zones?: ZoneDTO[];
    tablesByZone?: Record<string, TableDTO[]>;
    openingHours?: OpeningHoursDTO[];
    zoneClosures?: ZoneClosureDTO[];
}) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [view, setView] = useState<View>("week");
    const [date, setDate] = useState(new Date());
    const [selected, setSelected] = useState<IReservationAdmin | null>(null);

    const initialView = searchParams.get("view");
    const initialDate = searchParams.get("date");

    const [adminView, setAdminView] = useState<"calendar" | "floorplan">(
        initialView === "floorplan" ? "floorplan" : "calendar"
    );
    const [createDialogOpen, setCreateDialogOpen] = useState(false);

    const floorPlanInitialDate = useMemo(() => {
        const d = searchParams.get("date");
        if (d) return new Date(d + "T12:00:00");
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return today;
    }, [searchParams]);

    const [selectedGroup, setSelectedGroup] = useState<
        IReservationAdmin[] | null
    >(null);

    useEffect(() => {
        const d = searchParams.get("date");
        const v = searchParams.get("view");
        if (d) setDate(new Date(d + "T12:00:00"));
        if (v === "floorplan") setAdminView("floorplan");
        else if (v === "calendar") setAdminView("calendar");
    }, [searchParams]);

    //Refresh
    useEffect(() => {
        const interval = setInterval(() => {
            router.refresh();
        }, 60_000); // toutes les 30 secondes

        return () => clearInterval(interval);
    }, [router]);

    const blockedEvents = blockedSlots
        .filter((s) => s.type === "slot" && !!s.time) // exclut les blocs service (timeFrom/timeTo)
        // ← uniquement les créneaux
        .map((s) => {
            const start = new Date(s.date);
            const [hours, minutes] = s.time!.split(":").map(Number);
            start.setHours(hours, minutes, 0, 0);
            const end = new Date(start);
            end.setMinutes(end.getMinutes() + reservationSettings.slotInterval);
            return {
                id: s._id,
                title: s.reason ?? "Créneau bloqué",
                start,
                end,
                resource: null,
            };
        });

    const events = [
        ...(view === "month"
            ? reservations.map(toCalendarEvent)
            : groupBySlot(reservations)),
        ...(view !== "agenda" ? blockedEvents : []),
    ];

    //Styles blocages
    const eventStyleGetter = useCallback((event: CalendarEvent) => {
        if (event.resource === null) {
            return {
                style: {
                    backgroundColor: "#94a3b8",
                    border: "none",
                    borderRadius: "4px",
                    color: "white",
                    fontSize: "0.75rem",
                    padding: "2px 6px",
                    opacity: 0.7,
                },
            };
        }

        // Groupe de réservations (vue semaine)
        if (Array.isArray(event.resource)) {
            return {
                style: {
                    backgroundColor: "#6366f1",
                    border: "2px solid rgba(255,255,255,0.5)",
                    borderLeft: "4px solid rgba(0,0,0,0.2)",
                    borderRadius: "4px",
                    color: "white",
                    fontSize: "0.75rem",
                    padding: "2px 6px",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
                },
            };
        }

        // Réservation individuelle
        const color = statusConfig[event.resource.status].color;
        return {
            style: {
                backgroundColor: color,
                border: "2px solid rgba(255,255,255,0.5)",
                borderLeft: "4px solid rgba(0,0,0,0.2)",
                borderRadius: "4px",
                color: "white",
                fontSize: "0.75rem",
                padding: "2px 6px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
            },
        };
    }, []);

    function groupBySlot(reservations: IReservationAdmin[]): CalendarEvent[] {
        const map = new Map<string, IReservationAdmin[]>();

        for (const r of reservations) {
            const key = `${r.date}-${r.time}`;
            if (!map.has(key)) map.set(key, []);
            map.get(key)!.push(r);
        }

        return Array.from(map.values()).map((group) => {
            const first = group[0];
            const [hours, minutes] = first.time.split(":").map(Number);
            const start = new Date(first.date);
            start.setHours(hours, minutes, 0, 0);
            const end = new Date(start);
            end.setHours(hours + 1, minutes, 0, 0);
            const totalGuests = group.reduce((sum, r) => sum + r.guests, 0);

            return {
                id: `${first.date}-${first.time}`,
                title:
                    group.length === 1
                        ? `${first.firstName} ${first.lastName} (${first.guests}p)`
                        : `${group.length} rés. — ${totalGuests} couverts`,
                start,
                end,
                resource: group.length === 1 ? first : group,
            };
        });
    }

    // Dans ReservationCalendar
    const CustomToolbar = useCallback(
        (props: ToolbarProps<CalendarEvent>) => <CalendarToolbar {...props} />,
        []
    );

    ////// Test

    const upcomingUnassignedDates = useMemo(() => {
        if (!reservationSettings.tableReservationEnabled) return [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dateMap = new Map<string, number>();
        reservations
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
    }, [reservations, reservationSettings.tableReservationEnabled]);

    return (
        <>
            {/* Toggle Calendrier / Plan de salle */}
            <div className="flex items-center gap-3 px-4 lg:px-6 pt-4 flex-wrap">
                {reservationSettings.floorPlanEnabled && (
                    <>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => {
                                    const params = new URLSearchParams(
                                        window.location.search
                                    );
                                    const d = params.get("date");
                                    if (d) setDate(new Date(d + "T12:00:00"));
                                    setAdminView("calendar");
                                    params.delete("view"); // ← retire uniquement view
                                    window.history.replaceState(
                                        {},
                                        "",
                                        `?${params.toString()}`
                                    );
                                }}
                                className={cn(
                                    "flex items-center gap-1.5 px-3 py-1.5 rounded-l-md border text-sm font-medium transition-colors",
                                    adminView === "calendar"
                                        ? "bg-primary text-primary-foreground border-primary"
                                        : "bg-background hover:bg-muted border-border text-muted-foreground"
                                )}
                            >
                                <IconCalendar size={14} />
                                Calendrier
                            </button>
                            <button
                                onClick={() => setAdminView("floorplan")}
                                className={cn(
                                    "flex items-center gap-1.5 px-3 py-1.5 rounded-r-md border-y border-r text-sm font-medium transition-colors",
                                    adminView === "floorplan"
                                        ? "bg-primary text-primary-foreground border-primary"
                                        : "bg-background hover:bg-muted border-border text-muted-foreground"
                                )}
                            >
                                <IconLayoutGrid size={14} />
                                Plan de salle
                            </button>
                        </div>

                        {upcomingUnassignedDates.length > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-medium text-orange-600 dark:text-orange-400 flex items-center gap-1">
                                    <IconAlertTriangle size={13} />
                                    Sans table :
                                </span>
                                {upcomingUnassignedDates.map(
                                    ({ dateStr, count }) => (
                                        <button
                                            key={dateStr}
                                            onClick={() =>
                                                router.replace(
                                                    `?view=floorplan&date=${dateStr}`,
                                                    { scroll: false }
                                                )
                                            }
                                            className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium transition-colors border bg-white dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-700 hover:bg-orange-100 dark:hover:bg-orange-950/60"
                                        >
                                            {format(
                                                new Date(dateStr),
                                                "EEE d MMM",
                                                { locale: fr }
                                            )}
                                            <span className="flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300">
                                                {count}
                                            </span>
                                        </button>
                                    )
                                )}
                            </div>
                        )}
                    </>
                )}

                <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5 ml-auto"
                    onClick={() => setCreateDialogOpen(true)}
                >
                    <IconPlus size={14} />
                    Nouvelle réservation
                </Button>
            </div>

            {adminView === "calendar" ? (
                <>
                    <div className="flex-1 overflow-hidden p-4 lg:p-6">
                        <Calendar
                            localizer={localizer}
                            events={events}
                            view={view}
                            date={date}
                            onView={setView}
                            onNavigate={setDate}
                            onSelectEvent={(event) => {
                                if (Array.isArray(event.resource)) {
                                    setSelectedGroup(event.resource);
                                } else {
                                    setSelected(event.resource);
                                }
                            }}
                            eventPropGetter={eventStyleGetter}
                            culture="fr"
                            components={{ toolbar: CustomToolbar }}
                            messages={{
                                month: "Mois",
                                week: "Semaine",
                                day: "Jour",
                                today: "Aujourd'hui",
                                previous: "Précédent",
                                next: "Suivant",
                                noEventsInRange: "Aucune réservation",
                                agenda: "Agenda",
                                showMore: (total) => `+${total} de plus`,
                            }}
                            style={{ height: "100%" }}
                            min={new Date(0, 0, 0, 7, 0, 0)}
                            max={new Date(0, 0, 0, 23, 0, 0)}
                            dayPropGetter={(date) => {
                                const isBlocked =
                                    blockedSlots.some(
                                        (s) =>
                                            s.type === "day" &&
                                            isSameDay(new Date(s.date), date)
                                    ) ||
                                    zoneClosures.some(
                                        (c) =>
                                            c.zoneId === null &&
                                            isSameDay(new Date(c.date), date) &&
                                            c.slotRanges.length === 0
                                    );
                                if (isBlocked)
                                    return { className: "rbc-day-blocked" };
                                return {};
                            }}
                            slotPropGetter={(date) => {
                                const isDayBlocked =
                                    blockedSlots.some(
                                        (s) =>
                                            s.type === "day" &&
                                            isSameDay(new Date(s.date), date)
                                    ) ||
                                    zoneClosures.some(
                                        (c) =>
                                            c.zoneId === null &&
                                            isSameDay(new Date(c.date), date) &&
                                            c.slotRanges.length === 0
                                    );

                                const isServiceBlocked =
                                    !isDayBlocked &&
                                    zoneClosures.some((c) => {
                                        if (
                                            c.zoneId !== null ||
                                            !isSameDay(new Date(c.date), date)
                                        )
                                            return false;
                                        if (c.slotRanges.length === 0)
                                            return false;
                                        const h = date
                                            .getHours()
                                            .toString()
                                            .padStart(2, "0");
                                        const m = date
                                            .getMinutes()
                                            .toString()
                                            .padStart(2, "0");
                                        const timeStr = `${h}:${m}`;
                                        return c.slotRanges.some(
                                            (r) =>
                                                r.from <= timeStr &&
                                                timeStr < r.to
                                        );
                                    });

                                if (isDayBlocked || isServiceBlocked) {
                                    return { className: "rbc-day-blocked" };
                                }
                                return {};
                            }}
                        />
                    </div>

                    <>
                        <ReservationDetail
                            selected={selected}
                            setSelected={setSelected}
                            floorPlanEnabled={
                                reservationSettings.tableReservationEnabled
                            }
                        />
                        <ReservationGroupDetail
                            group={selectedGroup}
                            setGroup={setSelectedGroup}
                            setSelected={setSelected}
                        />
                    </>
                </>
            ) : (
                <FloorPlanView
                    key={format(floorPlanInitialDate, "yyyy-MM-dd")}
                    reservations={reservations}
                    zones={zones}
                    tablesByZone={tablesByZone}
                    tableDuration={reservationSettings.tableDuration}
                    blockedSlots={blockedSlots}
                    openingHours={openingHours}
                    zoneClosures={zoneClosures}
                    initialDate={floorPlanInitialDate}
                    slotInterval={reservationSettings.slotInterval}
                    maxCoversPerSlot={reservationSettings.maxCoversPerSlot}
                />
            )}

            <CreateReservationDialog
                open={createDialogOpen}
                onOpenChange={setCreateDialogOpen}
                onCreated={() => router.refresh()}
                openingHours={openingHours}
                slotInterval={reservationSettings.slotInterval}
                reservations={reservations}
                maxCoversPerSlot={reservationSettings.maxCoversPerSlot}
                zoneClosures={zoneClosures}
            />
        </>
    );
}
