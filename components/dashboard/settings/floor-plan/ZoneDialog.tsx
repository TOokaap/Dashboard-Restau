"use client";

import { useState, useEffect } from "react";
import { ZoneDTO } from "@/actions/zone";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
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

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { IconTrash } from "@tabler/icons-react";

type ZoneFormData = Omit<ZoneDTO, "_id" | "order">;

const DEFAULT: ZoneFormData = {
    name: "",
    gridCols: 10,
    gridRows: 8,
    isActive: false,
    disabledReason: "",
};

export default function ZoneDialog({
    open,
    zone,
    onClose,
    onCreate,
    onUpdate,
    onDelete,
}: {
    open: boolean;
    zone: ZoneDTO | null;
    onClose: () => void;
    onCreate: (data: ZoneFormData) => void;
    onUpdate: (data: Partial<ZoneFormData>) => void;
    onDelete?: () => void;
}) {
    const [form, setForm] = useState<ZoneFormData>(DEFAULT);

    useEffect(() => {
        setForm(
            zone
                ? {
                      name: zone.name,
                      gridCols: zone.gridCols,
                      gridRows: zone.gridRows,
                      isActive: zone.isActive,
                      disabledReason: zone.disabledReason ?? "",
                  }
                : DEFAULT
        );
    }, [zone, open]);

    function handleSubmit() {
        if (!form.name.trim()) return;
        zone ? onUpdate(form) : onCreate(form);
        onClose();
    }

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {zone ? "Modifier la zone" : "Nouvelle zone"}
                    </DialogTitle>
                </DialogHeader>

                <div className="flex flex-col gap-4 py-2">
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="z-name">Nom de la zone</Label>
                        <Input
                            id="z-name"
                            placeholder="Ex : Terrasse, Salle principale..."
                            value={form.name}
                            onChange={(e) =>
                                setForm((prev) => ({
                                    ...prev,
                                    name: e.target.value,
                                }))
                            }
                        />
                    </div>

                    <div className="flex gap-4">
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="z-cols">Colonnes</Label>
                            <Input
                                id="z-cols"
                                type="number"
                                min={5}
                                max={30}
                                className="w-20"
                                value={form.gridCols}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        gridCols: Number(e.target.value),
                                    }))
                                }
                            />
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="z-rows">Lignes</Label>
                            <Input
                                id="z-rows"
                                type="number"
                                min={5}
                                max={20}
                                className="w-20"
                                value={form.gridRows}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        gridRows: Number(e.target.value),
                                    }))
                                }
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col gap-1">
                                <Label>Zone active</Label>
                                <p className="text-xs text-muted-foreground">
                                    Si désactivée, les clients ne peuvent pas
                                    réserver dans cette zone
                                </p>
                            </div>
                            <Switch
                                checked={form.isActive}
                                disabled={!zone}
                                onCheckedChange={(v) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        isActive: v,
                                    }))
                                }
                            />
                        </div>
                        {!zone && (
                            <p className="text-xs text-muted-foreground">
                                La zone sera inactive par défaut. Activez-la une
                                fois configurée.
                            </p>
                        )}
                    </div>

                    {!form.isActive && (
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="z-reason">
                                Raison affichée aux clients
                            </Label>
                            <Input
                                id="z-reason"
                                placeholder="Ex : Terrasse fermée pour l'hiver"
                                value={form.disabledReason ?? ""}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        disabledReason: e.target.value,
                                    }))
                                }
                            />
                        </div>
                    )}
                </div>

                <DialogFooter>
                    {zone && onDelete && (
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    className="gap-1 mr-auto"
                                >
                                    <IconTrash size={14} />
                                    Supprimer
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Supprimer la zone ?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        La zone <strong>"{zone.name}"</strong>{" "}
                                        et toutes ses tables seront supprimées
                                        définitivement. Cette action est
                                        irréversible.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>
                                        Annuler
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                        className="!bg-destructive !text-destructive-foreground hover:!bg-destructive/90"
                                        onClick={() => {
                                            onDelete();
                                            onClose();
                                        }}
                                    >
                                        Supprimer
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}

                    <Button variant="outline" onClick={onClose}>
                        Annuler
                    </Button>
                    <Button onClick={handleSubmit} disabled={!form.name.trim()}>
                        {zone ? "Enregistrer" : "Créer"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
