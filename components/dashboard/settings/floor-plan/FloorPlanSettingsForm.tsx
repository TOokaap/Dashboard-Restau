"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
    ReservationSettingsDTO,
    saveReservationSettings,
} from "@/actions/reservationSettings";

export function FloorPlanSettingsForm({
    settings,
}: {
    settings: ReservationSettingsDTO;
}) {
    const router = useRouter();
    const [form, setForm] = useState<ReservationSettingsDTO>(settings);
    const [loading, setLoading] = useState(false);

    async function handleSubmit() {
        setLoading(true);
        const result = await saveReservationSettings(form);
        setLoading(false);
        if (result.success) {
            toast.success("Paramètres mis à jour.");
            router.refresh();
        } else {
            toast.error(result.error);
        }
    }

    return (
        <Card className="max-w-2xl">
            <CardHeader>
                <CardTitle className="text-base">Paramètres</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <Label>Activer la réservation par table</Label>
                        <p className="text-xs text-muted-foreground">
                            Les clients pourront choisir une table sur le plan
                            de salle
                        </p>
                    </div>
                    <Switch
                        checked={form.floorPlanEnabled}
                        onCheckedChange={(checked) =>
                            setForm((prev) => ({
                                ...prev,
                                floorPlanEnabled: checked,
                            }))
                        }
                    />
                </div>

                {form.floorPlanEnabled && (
                    <>
                        <hr />
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col gap-1">
                                <Label>Activer la réservation par table (côté client)</Label>
                                <p className="text-xs text-muted-foreground">
                                    Les clients pourront choisir une table sur le plan de salle
                                </p>
                            </div>
                            <Switch
                                checked={form.tableReservationEnabled}
                                onCheckedChange={(checked) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        tableReservationEnabled: checked,
                                    }))
                                }
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label>Durée d'occupation d'une table</Label>
                            <Select
                                value={String(form.tableDuration)}
                                onValueChange={(val) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        tableDuration: Number(val),
                                    }))
                                }
                            >
                                <SelectTrigger className="w-48">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="60">1 heure</SelectItem>
                                    <SelectItem value="90">1h30</SelectItem>
                                    <SelectItem value="120">2 heures</SelectItem>
                                    <SelectItem value="150">2h30</SelectItem>
                                    <SelectItem value="180">3 heures</SelectItem>
                                </SelectContent>
                            </Select>
                            <p className="text-xs text-muted-foreground">
                                Durée pendant laquelle une table est considérée
                                occupée après une réservation
                            </p>
                        </div>
                    </>
                )}

                <Button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="w-fit"
                >
                    Sauvegarder
                </Button>
            </CardContent>
        </Card>
    );
}
