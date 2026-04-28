"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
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
} from "@/components/ui/alert-dialog";
import { activateSiteConfig, deleteSiteConfig } from "@/actions/siteConfig";
import type { ISiteConfig } from "@/models/siteConfig.schema";
import { cn } from "@/lib/utils";

export function VersionHistory({
    configs,
    activeId,
}: {
    configs: ISiteConfig[];
    activeId: string;
}) {
    const router = useRouter();
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [loadingId, setLoadingId] = useState<string | null>(null);

    async function handleActivate(id: string) {
        setLoadingId(id);
        const result = await activateSiteConfig(id);
        setLoadingId(null);
        if (result.success) {
            toast.success("Version activée");
            router.refresh();
        } else {
            toast.error("Erreur lors de l'activation.");
        }
    }

    async function handleDelete(id: string) {
        const result = await deleteSiteConfig(id);
        setDeletingId(null);
        if (result.success) {
            toast.success("Version supprimée");
            router.refresh();
        } else {
            toast.error(result.message ?? "Erreur lors de la suppression.");
        }
    }

    if (configs.length === 0) {
        return (
            <p className="text-xs text-muted-foreground">Aucune version disponible.</p>
        );
    }

    return (
        <>
            <div className="flex flex-col gap-2">
                {configs.map((c) => {
                    const id = (c as any)._id?.toString() ?? "";
                    const isActive = id === activeId || c.isActive;
                    const isCurrent = id === activeId;

                    return (
                        <div
                            key={id}
                            className={cn(
                                "flex items-center justify-between rounded-lg border px-3 py-2 text-sm",
                                isActive && "border-primary/40 bg-primary/5"
                            )}
                        >
                            <div className="flex flex-col gap-0.5 min-w-0">
                                <span className="font-medium truncate">{c.versionName}</span>
                                {c.createdAt && (
                                    <span className="text-[10px] text-muted-foreground">
                                        {format(new Date(c.createdAt), "d MMM yyyy à HH:mm", { locale: fr })}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 ml-2">
                                {isActive ? (
                                    <span className="text-[10px] font-semibold text-primary px-2 py-0.5 rounded-full bg-primary/10">
                                        Active
                                    </span>
                                ) : (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-6 text-[11px] px-2"
                                        disabled={loadingId === id}
                                        onClick={() => handleActivate(id)}
                                    >
                                        Activer
                                    </Button>
                                )}
                                {!isCurrent && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                                        onClick={() => setDeletingId(id)}
                                    >
                                        ×
                                    </Button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <AlertDialog open={!!deletingId} onOpenChange={(open) => !open && setDeletingId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Supprimer cette version ?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Cette action est irréversible.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            onClick={() => deletingId && handleDelete(deletingId)}
                        >
                            Supprimer
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
