"use client";

import {
    confirmReservation,
    IReservationAdmin,
    refuseReservation,
} from "@/actions/reservation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
import { useIsMobile } from "@/hooks/use-mobile";
import { format, getDay, parse, startOfWeek } from "date-fns";
import { fr } from "date-fns/locale";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { dateFnsLocalizer } from "react-big-calendar";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { IconAlertTriangle } from "@tabler/icons-react";

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek: () => startOfWeek(new Date(), { locale: fr }),
    getDay,
    locales: { fr },
});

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

function DialogRefuseReservation({
    loading,
    handleRefuse,
}: {
    loading: boolean;
    handleRefuse: (message?: string) => void;
}) {
    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState("");

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger asChild>
                <Button
                    variant="destructive"
                    onClick={(e) => e.stopPropagation()}
                >
                    <span>Refuser</span>
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        Refuser la réservation ?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        Un email sera envoyé au client pour l'informer du refus.
                        Cette action est irréversible.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <Textarea
                    placeholder="Message optionnel pour le client (raison du refus, alternative...)"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={3}
                />
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={loading}>
                        Annuler
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={() => handleRefuse(message || undefined)}
                        disabled={loading}
                        className="!bg-destructive !text-destructive-foreground hover:!bg-destructive/90"
                    >
                        Refuser
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

function ReservationInfo({
    selected,
    loading,
    onReassign,
    handleConfirm,
    handleRefuse,
    setSelected,
    floorPlanEnabled,
}: {
    selected: IReservationAdmin;
    loading: boolean;
    onReassign?: (r: IReservationAdmin) => void;
    handleConfirm: () => void;
    handleRefuse: (message?: string) => void;
    setSelected: (value: null) => void;
    floorPlanEnabled: boolean;
}) {
    return (
        <div className="px-4 pb-6 flex flex-col gap-4">
            <Badge
                className="w-fit text-white"
                style={{
                    backgroundColor: statusConfig[selected.status].color,
                }}
            >
                {statusConfig[selected.status].label}
            </Badge>
            <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                    <p className="text-muted-foreground">Date</p>
                    <p className="font-medium">
                        {format(selected.date, "dd MMMM yyyy", { locale: fr })}
                    </p>
                </div>
                <div>
                    <p className="text-muted-foreground">Heure</p>
                    <p className="font-medium">{selected.time}</p>
                </div>
                <div>
                    <p className="text-muted-foreground">Personnes</p>
                    <p className="font-medium">{selected.guests}</p>
                </div>
                <div>
                    <p className="text-muted-foreground">Téléphone</p>
                    <p className="font-medium">{selected.phone}</p>
                </div>
                <div className="col-span-2">
                    <p className="text-muted-foreground">Email</p>
                    <p className="font-medium">{selected.email}</p>
                </div>
                {selected.message && (
                    <div className="col-span-2">
                        <p className="text-muted-foreground">Message</p>
                        <p className="font-medium">{selected.message}</p>
                    </div>
                )}
            </div>

            {selected.tableIds.length > 0 && (
                <div className="flex flex-col gap-1.5">
                    <p className="text-sm text-muted-foreground">
                        Tables assignées
                    </p>
                    <div className="flex flex-col gap-0.5">
                        <p className="text-sm font-medium">
                            {selected.tableIds.length === 1
                                ? "1 table assignée"
                                : `Fusion de ${selected.tableIds.length} tables`}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {selected.tableSource === "client"
                                ? "✦ Table choisie par le client"
                                : selected.tableSource === "admin"
                                ? "Assignée par l'administrateur"
                                : null}
                        </p>
                    </div>
                    {/* Bouton modifier uniquement dans le plan */}
                    {onReassign && (
                        <Button
                            variant="outline"
                            size="sm"
                            className="w-fit mt-0.5"
                            onClick={() => {
                                setSelected(null);
                                onReassign(selected);
                            }}
                        >
                            Modifier l'assignation
                        </Button>
                    )}
                </div>
            )}

            {/* Aucune table — visible uniquement dans le plan */}
            {onReassign && selected.tableIds.length === 0 && (
                <p className="text-sm text-orange-500">Aucune table assignée</p>
            )}

            {selected.status === "pending_confirm" && (
                <div className="flex flex-col gap-2 mt-2">
                    {floorPlanEnabled && selected.tableIds.length === 0 && (
                        <div className="flex flex-col gap-1.5 text-xs text-orange-500">
                            <p className="flex items-center gap-1.5">
                                <IconAlertTriangle
                                    size={13}
                                    className="shrink-0"
                                />
                                Assignez une table depuis le plan de salle avant
                                de confirmer.
                            </p>
                            <a
                                href={`/admin/reservations?view=floorplan&date=${format(
                                    new Date(selected.date),
                                    "yyyy-MM-dd"
                                )}`}
                                className="underline font-medium ml-[21px]"
                            >
                                Ouvrir le plan de salle →
                            </a>
                        </div>
                    )}
                    <div className="flex gap-2">
                        <Button
                            onClick={handleConfirm}
                            className="flex-1"
                            disabled={
                                floorPlanEnabled &&
                                selected.tableIds.length === 0
                            }
                        >
                            Confirmer
                        </Button>
                        <DialogRefuseReservation
                            loading={loading}
                            handleRefuse={handleRefuse}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

export default function ReservationDetail({
    selected,
    setSelected,
    onReassign,
    floorPlanEnabled = false,
}: {
    selected: IReservationAdmin | null;
    setSelected: (value: null) => void;
    onReassign?: (reservation: IReservationAdmin) => void;
    floorPlanEnabled?: boolean;
}) {
    const isMobile = useIsMobile();
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    async function handleConfirm() {
        if (!selected) return;
        setLoading(true);
        const result = await confirmReservation(selected._id);
        setLoading(false);
        if (result.success) {
            toast.success("Réservation confirmée, le client a été notifié.");
            setSelected(null);
            router.refresh();
        } else {
            toast.error(result.error);
        }
    }

    async function handleRefuse(message?: string) {
        if (!selected) return;
        setLoading(true);
        const result = await refuseReservation(selected._id, message);
        setLoading(false);
        if (result.success) {
            toast.success("Réservation refusée, le client a été notifié.");
            setSelected(null);
            router.refresh();
        } else {
            toast.error(result.error);
        }
    }

    if (isMobile) {
        return (
            <Drawer
                open={!!selected}
                onOpenChange={(open) => !open && setSelected(null)}
            >
                <DrawerContent>
                    <DrawerHeader>
                        <DrawerTitle>
                            {selected?.firstName} {selected?.lastName}
                        </DrawerTitle>
                    </DrawerHeader>
                    {selected && (
                        <ReservationInfo
                            selected={selected}
                            loading={loading}
                            onReassign={onReassign}
                            handleConfirm={handleConfirm}
                            handleRefuse={handleRefuse}
                            setSelected={setSelected}
                            floorPlanEnabled={floorPlanEnabled}
                        />
                    )}
                </DrawerContent>
            </Drawer>
        );
    }

    return (
        <Sheet
            open={!!selected}
            onOpenChange={(open) => !open && setSelected(null)}
        >
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>
                        {selected?.firstName} {selected?.lastName}
                    </SheetTitle>
                </SheetHeader>
                {selected && (
                    <ReservationInfo
                        selected={selected}
                        loading={loading}
                        onReassign={onReassign}
                        handleConfirm={handleConfirm}
                        handleRefuse={handleRefuse}
                        setSelected={setSelected}
                        floorPlanEnabled={floorPlanEnabled}
                    />
                )}
            </SheetContent>
        </Sheet>
    );
}
