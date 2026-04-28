"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
    ReservationSettingsDTO,
    saveReservationSettings,
} from "@/actions/reservationSettings";

export function ReservationSettingsForm({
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
        <div className="flex flex-col gap-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">
                        Paramètres des créneaux
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                        <Label>Intervalle entre les créneaux</Label>
                        <Select
                            value={String(form.slotInterval)}
                            onValueChange={(val) =>
                                setForm((prev) => ({
                                    ...prev,
                                    slotInterval: Number(val) as 15 | 30 | 60,
                                }))
                            }
                        >
                            <SelectTrigger className="w-48">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="15">15 minutes</SelectItem>
                                <SelectItem value="30">30 minutes</SelectItem>
                                <SelectItem value="60">1 heure</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor="maxCoversPerSlot">
                            Nombre maximum de couverts par créneau
                        </Label>
                        <Input
                            id="maxCoversPerSlot"
                            type="number"
                            min={1}
                            className="w-48"
                            value={form.maxCoversPerSlot}
                            onChange={(e) =>
                                setForm((prev) => ({
                                    ...prev,
                                    maxCoversPerSlot: Number(e.target.value),
                                }))
                            }
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor="maxGuestsPerBooking">
                            Limite de personnes par réservation
                        </Label>
                        <Input
                            id="maxGuestsPerBooking"
                            type="number"
                            min={1}
                            className="w-48"
                            value={form.maxGuestsPerBooking}
                            onChange={(e) =>
                                setForm((prev) => ({
                                    ...prev,
                                    maxGuestsPerBooking: Number(e.target.value),
                                }))
                            }
                        />
                        <p className="text-xs text-muted-foreground">
                            Au-delà de cette limite, le client sera invité à
                            appeler le restaurant pour réserver.
                        </p>
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor="minNoticeHours">
                            Délai minimum avant réservation (heures)
                        </Label>
                        <Input
                            id="minNoticeHours"
                            type="number"
                            min={0}
                            className="w-48"
                            value={form.minNoticeHours}
                            onChange={(e) =>
                                setForm((prev) => ({
                                    ...prev,
                                    minNoticeHours: Number(e.target.value),
                                }))
                            }
                        />
                        <p className="text-xs text-muted-foreground">
                            Ex : 2 = impossible de réserver moins de 2h avant le
                            créneau
                        </p>
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor="maxAdvanceDays">
                            Durée maximale de réservation à l'avance (jours)
                        </Label>
                        <Input
                            id="maxAdvanceDays"
                            type="number"
                            min={1}
                            className="w-48"
                            value={form.maxAdvanceDays}
                            onChange={(e) =>
                                setForm((prev) => ({
                                    ...prev,
                                    maxAdvanceDays: Number(e.target.value),
                                }))
                            }
                        />
                        <p className="text-xs text-muted-foreground">
                            Ex : 30 = impossible de réserver plus de 30 jours à
                            l'avance
                        </p>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Notifications</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <div className="flex flex-col gap-1">
                            <Label>Notifications par email</Label>
                            <p className="text-xs text-muted-foreground">
                                Recevoir un email à chaque nouvelle réservation
                            </p>
                        </div>
                        <Switch
                            checked={form.emailNotificationsEnabled}
                            onCheckedChange={(checked) =>
                                setForm((prev) => ({
                                    ...prev,
                                    emailNotificationsEnabled: checked,
                                }))
                            }
                        />
                    </div>

                    {form.emailNotificationsEnabled && (
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="notificationEmail">
                                Email de notification
                            </Label>
                            <Input
                                id="notificationEmail"
                                type="email"
                                value={form.notificationEmail}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        notificationEmail: e.target.value,
                                    }))
                                }
                                placeholder="patron@restaurant.fr"
                                className="max-w-sm"
                            />
                        </div>
                    )}
                </CardContent>
            </Card>

            <Button onClick={handleSubmit} disabled={loading} className="w-fit">
                Sauvegarder
            </Button>
        </div>
    );
}
