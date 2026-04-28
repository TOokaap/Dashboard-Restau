// @/components/admin/news/StatusToggle.tsx
"use client";

import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
    IconCircleCheck,
    IconFileText,
    IconCircleX,
} from "@tabler/icons-react";

import { toast } from "sonner";

import { updateEventStatus } from "@/actions/events";
import { CheckCheck } from "lucide-react";
import { getEventStatus, getStatusEvent } from "@/lib/utils";
import { IEvent } from "@/models/events.schema";

export function StatusToggle({
    event,
    initialStatus,
}: {
    event: IEvent;
    initialStatus: string;
}) {
    const [status, setStatus] = useState(initialStatus);
    const [loading, setLoading] = useState(false);

    const handleStatusChange = async (newStatus: string) => {
        if (!newStatus || newStatus === status) return;

        setLoading(true);
        try {
            const result = await updateEventStatus(event, newStatus);
            if (result.success) {
                setStatus(newStatus);
                toast.success(
                    `Statut mis à jour : ${getEventStatus[newStatus].label}`
                );
            } else {
                toast.error("Erreur lors de la mise à jour");
            }
        } catch (error) {
            toast.error("Une erreur est survenue");
        } finally {
            setLoading(false);
        }
    };

    return (
        <ToggleGroup
            type="single"
            value={status}
            onValueChange={handleStatusChange}
            disabled={loading}
            className="border rounded-md bg-background p-1"
        >
            <ToggleGroupItem
                value="published"
                className="gap-2 data-[state=on]:bg-green-100 data-[state=on]:text-green-700"
            >
                <IconCircleCheck size={16} />
                {status === "published" ? "Publié" : "Publier"}
            </ToggleGroupItem>
            <ToggleGroupItem
                value="draft"
                className="gap-2 data-[state=on]:bg-amber-100 data-[state=on]:text-amber-700"
            >
                <IconFileText size={16} /> Brouillon
            </ToggleGroupItem>
            <ToggleGroupItem
                value="cancelled"
                className="gap-2 data-[state=on]:bg-amber-100 data-[state=on]:text-amber-700"
            >
                <IconCircleX size={16} />
                {status === "cancelled" ? "Annulé" : "Annuler"}
            </ToggleGroupItem>
            <ToggleGroupItem
                value="completed"
                className="gap-2 data-[state=on]:bg-slate-200 data-[state=on]:text-slate-700"
            >
                <CheckCheck size={16} />
                {status === "completed" ? "Terminé" : "Terminer"}
            </ToggleGroupItem>
        </ToggleGroup>
    );
}
