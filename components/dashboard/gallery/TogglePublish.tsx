"use client";

import { updatePublish } from "@/actions/gallery";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { photoItem } from "@/models/photo.schema";
import React from "react";
import { toast } from "sonner";

export default function TogglePublish({ photo }: { photo: photoItem }) {
    const [isPending, startTransition] = React.useTransition();

    // États simplifiés pour la logique
    const isPublished = photo.status === "published";

    const handleAction = (newStatus: "draft" | "published") => {
        startTransition(async () => {
            try {
                if (newStatus === "published") {
                    const res = await updatePublish(photo._id, newStatus);
                    if (res.success) {
                        toast.success("Photo publiée sur le site");
                    }
                } else {
                    const res = await updatePublish(photo._id, newStatus);
                    if (res.success) {
                        toast.success(
                            "Photo retirée du site et mise en brouillon"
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
                variant={isPublished ? "secondary" : "ghost"}
                size="sm"
                className={cn(
                    "h-8 px-3 rounded-md transition-all gap-2",
                    isPublished &&
                        "bg-white shadow-sm hover:bg-white text-green-600"
                )}
                onClick={() => handleAction("published")}
                disabled={isPending}
            >
                Publié
            </Button>
            {/* Bouton BROUILLON */}
            <Button
                variant={isPublished ? "ghost" : "secondary"}
                size="sm"
                className={cn(
                    "h-8 px-3 rounded-md transition-all",
                    !isPublished &&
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
