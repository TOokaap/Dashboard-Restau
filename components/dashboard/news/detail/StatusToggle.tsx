// @/components/admin/news/StatusToggle.tsx
"use client";

import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
    IconCircleCheck,
    IconFileText,
    IconArchive,
} from "@tabler/icons-react";
import { updateNewsStatus } from "@/actions/news"; // Tu devras créer cette action
import { toast } from "sonner";
import { getStatus } from "@/lib/utils";
import { newsItem } from "@/models/news.schema";

export function StatusToggle({
    news,
    initialStatus,
}: {
    news: newsItem;
    initialStatus: string;
}) {
    const [status, setStatus] = useState(initialStatus);
    const [loading, setLoading] = useState(false);

    const handleStatusChange = async (newStatus: string) => {
        if (!newStatus || newStatus === status) return;

        setLoading(true);
        try {
            const result = await updateNewsStatus(news, newStatus);
            if (result.success) {
                setStatus(newStatus);
                toast.success(`Statut mis à jour : ${getStatus(newStatus)}`);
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
                value="archived"
                className="gap-2 data-[state=on]:bg-slate-200 data-[state=on]:text-slate-700"
            >
                <IconArchive size={16} />
                {status === "archived" ? "Archivé" : "Archiver"}
            </ToggleGroupItem>
        </ToggleGroup>
    );
}
