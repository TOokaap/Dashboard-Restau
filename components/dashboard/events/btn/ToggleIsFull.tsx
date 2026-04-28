// components/admin/events/ToggleFullStatus.tsx
"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { updateEventisFull } from "@/actions/events";
import { toast } from "sonner";
import { IEvent } from "@/models/events.schema";

export default function ToggleIsFull({ event }: { event: IEvent }) {
    const [isFull, setIsFull] = useState(event.isFull);
    const [loading, setLoading] = useState(false);

    const handleToggle = async (checked: boolean) => {
        setLoading(true);
        try {
            const result = await updateEventisFull(event, checked);
            if (result.success) {
                setIsFull(checked);
                toast.success(
                    checked ? "Événement complet !" : "Places libérées"
                );
            }
        } catch (error) {
            toast.error("Erreur de mise à jour");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center gap-2 bg-muted/50 px-2 py-1 rounded-lg border">
            <Switch
                checked={isFull}
                onCheckedChange={handleToggle}
                disabled={loading}
            />
            <Label className="text-[10px] uppercase font-bold cursor-pointer">
                Complet
            </Label>
        </div>
    );
}
