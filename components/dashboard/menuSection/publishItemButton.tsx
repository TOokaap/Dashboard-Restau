"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Loader2, RefreshCw } from "lucide-react";
import { updateIsPublished } from "@/actions/menu";

export function PublishItemButton({ item }: { item: any }) {
    const [isPending, startTransition] = React.useTransition();

    // États simplifiés pour la logique
    const isDraft = !item.isPublished;
    const isModified = item.isPublished && item.hasPendingChanges;
    const isSynced = item.isPublished && !item.hasPendingChanges;

    const handleAction = (newStatus: "draft" | "published") => {
        startTransition(async () => {
            try {
                if (newStatus === "published") {
                    const res = await updateIsPublished(item._id, newStatus);
                    if (res.success) {
                        toast.success("Article publié sur le site");
                    }
                } else {
                    if (!item.isFeatured) {
                        const res = await updateIsPublished(
                            item._id,
                            newStatus
                        );
                        if (res.success) {
                            toast.success(
                                "Article retiré du site et mis en brouillon"
                            );
                        }
                    } else {
                        toast.error(
                            "L'élément est affiché dans la suggestion du site, veuillez retirer l'élément de la suggestion avant de le dépublier."
                        );
                    }
                }
            } catch (error) {
                toast.error("Erreur de mise à jour");
            }
        });
    };

    return (
        <div className="flex items-center gap-0 p-1 bg-muted rounded-lg w-fit border">
            <Button
                variant={isSynced || isModified ? "secondary" : "ghost"}
                size="sm"
                className={cn(
                    "h-8 px-3 rounded-md transition-all gap-2",
                    isSynced &&
                        "bg-white shadow-sm hover:bg-white text-green-600",
                    isModified &&
                        "bg-blue-50 text-blue-600 hover:bg-blue-100 border-blue-200 animate-pulse-slow"
                )}
                onClick={() => handleAction("published")}
                disabled={isPending}
            >
                {isModified ? <RefreshCw className="w-3 h-3" /> : null}
                {isModified ? "Sync." : "Publié"}
            </Button>
            {/* Bouton BROUILLON */}
            <Button
                variant={isDraft ? "secondary" : "ghost"}
                size="sm"
                className={cn(
                    "h-8 px-3 rounded-md transition-all",
                    isDraft &&
                        "bg-white shadow-sm hover:bg-white text-orange-600"
                )}
                onClick={() => handleAction("draft")}
                disabled={isPending}
            >
                Brouillon
            </Button>

            {/* Bouton PUBLIER / SYNCHRONISER */}
        </div>
    );
}
