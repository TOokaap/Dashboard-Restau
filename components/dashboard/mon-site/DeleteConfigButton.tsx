"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteSiteConfig, getAllSiteConfigs } from "@/actions/siteConfig";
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
import { Button } from "@/components/ui/button";
import type { ISiteConfig } from "@/models/siteConfig.schema";

type Props = {
    selectedVersionId: string;
    activeVersion: ISiteConfig | null;
    history: ISiteConfig[];
    setHistory: (configs: ISiteConfig[]) => void;
    setSiteData: (data: any) => void;
    setSelectedVersionId: (id: string) => void;
    setIframeKey: (fn: (prev: number) => number) => void;
};

export function DeleteConfigButton({
    selectedVersionId,
    activeVersion,
    history,
    setHistory,
    setSiteData,
    setSelectedVersionId,
    setIframeKey,
}: Props) {
    const [open, setOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        if (!selectedVersionId) return;
        setIsDeleting(true);

        if (history.length === 1) {
            setIsDeleting(false);
            toast.error("Impossible de supprimer la seule version disponible.");
            return;
        }

        const activeId = (activeVersion as any)?._id?.toString() ?? "";
        if (selectedVersionId === activeId) {
            setIsDeleting(false);
            toast.error(
                "Cette version est actuellement en ligne. Rendez d'abord une autre version active.",
                { duration: 6000 }
            );
            return;
        }

        const result = await deleteSiteConfig(selectedVersionId);
        if (result.success) {
            toast.success("Version supprimée !");
            const updatedHistory = await getAllSiteConfigs();
            setHistory(updatedHistory);

            const newActive = updatedHistory.find(
                (v: ISiteConfig) => (v as any)._id?.toString() === activeId
            );
            if (newActive) setSiteData(newActive);
            setSelectedVersionId(activeId);
            setIframeKey((prev) => prev + 1);
        } else {
            toast.error("Erreur lors de la suppression.");
        }

        setIsDeleting(false);
        setOpen(false);
    };

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger asChild>
                <Button
                    size="sm"
                    variant="destructive"
                    disabled={!selectedVersionId || isDeleting}
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Supprimer cette version ?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action est irréversible.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>Annuler</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                        {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isDeleting ? "Suppression..." : "Supprimer"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
