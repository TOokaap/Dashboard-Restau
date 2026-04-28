"use client";

import { IReservationAdmin } from "@/actions/reservation";
import { Badge } from "@/components/ui/badge";
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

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

function GroupList({
    group,
    setGroup,
    setSelected,
}: {
    group: IReservationAdmin[];
    setGroup: (value: null) => void;
    setSelected: (value: IReservationAdmin) => void;
}) {
    const first = group[0];
    const totalGuests = group.reduce((sum, r) => sum + r.guests, 0);

    return (
        <>
            <p className="text-sm text-muted-foreground px-4">
                {format(new Date(first.date), "dd MMMM yyyy", { locale: fr })}
                {" · "}
                {group.length} réservation{group.length > 1 ? "s" : ""} {" · "}
                {totalGuests} couverts
            </p>
            <div className="flex flex-col gap-2 mt-4 px-4 pb-6">
                {group.map((r) => (
                    <button
                        key={r._id}
                        onClick={() => {
                            setGroup(null);
                            setSelected(r);
                        }}
                        className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted transition-colors text-left"
                    >
                        <div className="flex flex-col gap-1">
                            <p className="font-medium text-sm">
                                {r.firstName} {r.lastName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {r.guests} personne{r.guests > 1 ? "s" : ""}
                            </p>
                        </div>
                        <Badge
                            className="text-white text-xs"
                            style={{
                                backgroundColor: statusConfig[r.status].color,
                            }}
                        >
                            {statusConfig[r.status].label}
                        </Badge>
                    </button>
                ))}
            </div>
        </>
    );
}

export default function ReservationGroupDetail({
    group,
    setGroup,
    setSelected,
}: {
    group: IReservationAdmin[] | null;
    setGroup: (value: null) => void;
    setSelected: (value: IReservationAdmin) => void;
}) {
    const isMobile = useIsMobile();

    if (!group || group.length === 0) return null;

    const first = group[0];

    if (isMobile) {
        return (
            <Drawer
                open={!!group}
                onOpenChange={(open) => !open && setGroup(null)}
            >
                <DrawerContent>
                    <DrawerHeader>
                        <DrawerTitle>{first.time}</DrawerTitle>
                    </DrawerHeader>
                    <GroupList
                        group={group}
                        setGroup={setGroup}
                        setSelected={setSelected}
                    />
                </DrawerContent>
            </Drawer>
        );
    }

    return (
        <Sheet open={!!group} onOpenChange={(open) => !open && setGroup(null)}>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>{first.time}</SheetTitle>
                    <SheetDescription aria-describedby={undefined} />
                </SheetHeader>
                <GroupList
                    group={group}
                    setGroup={setGroup}
                    setSelected={setSelected}
                />
            </SheetContent>
        </Sheet>
    );
}
