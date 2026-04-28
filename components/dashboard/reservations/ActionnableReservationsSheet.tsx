"use client";

import { useEffect, useState } from "react";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
    getActionableReservations,
    type IReservationAdmin,
} from "@/actions/reservation";

interface Props {
    open: boolean;
    onClose: () => void;
}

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

type Group = {
    label: string;
    dotColor: string;
    textColor: string;
    items: IReservationAdmin[];
};

export function ActionableReservationsSheet({ open, onClose }: Props) {
    const [reservations, setReservations] = useState<IReservationAdmin[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!open) return;
        setLoading(true);
        getActionableReservations().then(({ reservations }) => {
            setReservations(reservations);
            setLoading(false);
        });
    }, [open]);

    const bothIssues = reservations.filter(
        (r) => r.status === "pending_confirm" && r.tableIds.length === 0
    );
    const onlyConfirm = reservations.filter(
        (r) => r.status === "pending_confirm" && r.tableIds.length > 0
    );
    const onlyTable = reservations.filter(
        (r) => r.status !== "pending_confirm" && r.tableIds.length === 0
    );

    const groups: Group[] = [
        {
            label: "À confirmer · sans table",
            dotColor: "bg-red-500",
            textColor: "text-red-500",
            items: bothIssues,
        },
        {
            label: "À confirmer",
            dotColor: "bg-orange-500",
            textColor: "text-orange-500",
            items: onlyConfirm,
        },
        {
            label: "Sans table assignée",
            dotColor: "bg-yellow-500",
            textColor: "text-yellow-600",
            items: onlyTable,
        },
    ].filter((g) => g.items.length > 0);

    const getUrl = (r: IReservationAdmin) => {
        const dateStr = format(new Date(r.date), "yyyy-MM-dd");
        const view = r.tableIds.length === 0 ? "floorplan" : "calendar";
        return `/reservations?view=${view}&date=${dateStr}`;
    };

    return (
        <Sheet open={open} onOpenChange={onClose}>
            <SheetContent className="flex flex-col px-4">
                <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                        Réservations à traiter
                        {!loading && (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1.5 text-[11px] font-semibold text-white">
                                {reservations.length}
                            </span>
                        )}
                    </SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto flex flex-col gap-6 mt-4">
                    {loading ? (
                        <div className="flex flex-col gap-3">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <Skeleton
                                    key={i}
                                    className="h-16 w-full rounded-lg"
                                />
                            ))}
                        </div>
                    ) : reservations.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center mt-8">
                            Aucune réservation à traiter 🎉
                        </p>
                    ) : (
                        groups.map((group) => (
                            <div
                                key={group.label}
                                className="flex flex-col gap-2"
                            >
                                <div className="flex items-center gap-2 px-1 mb-1">
                                    <span
                                        className={`h-2 w-2 rounded-full shrink-0 ${group.dotColor}`}
                                    />
                                    <span
                                        className={`text-xs font-semibold uppercase tracking-wide ${group.textColor}`}
                                    >
                                        {group.label}
                                    </span>
                                    <span className="text-xs text-muted-foreground ml-auto">
                                        {group.items.length}
                                    </span>
                                </div>

                                {group.items.map((r) => (
                                    <a
                                        key={r._id}
                                        href={getUrl(r)}
                                        onClick={onClose}
                                        className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted transition-colors text-left"
                                    >
                                        <div className="flex flex-col gap-1">
                                            <p className="font-medium text-sm">
                                                {r.firstName} {r.lastName}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {format(
                                                    new Date(r.date),
                                                    "EEE d MMM",
                                                    { locale: fr }
                                                )}{" "}
                                                · {r.time} · {r.guests} pers.
                                            </p>
                                        </div>
                                    </a>
                                ))}
                            </div>
                        ))
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
}
