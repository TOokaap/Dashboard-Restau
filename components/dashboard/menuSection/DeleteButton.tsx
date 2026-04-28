"use client";

import { IconTrash } from "@tabler/icons-react";
import { deleteMenuBarista } from "@/actions/menu";
import { toast } from "sonner";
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
import { useState } from "react";
import { Loader2 } from "lucide-react";

interface DeleteButtonProps {
    id: string;
    title: string;
}

export function DeleteButton({ id, title }: DeleteButtonProps) {
    const [open, setOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async (e: React.MouseEvent) => {
        e.preventDefault();
        setIsDeleting(true);

        const result = await deleteMenuBarista(id);

        try {
            if (result.success) {
                toast.success("Supprimé !", {
                    description: `${title} a été retiré de la carte.`,
                });
                setOpen(false);
            } else {
                toast.error("Erreur", {
                    description: "Impossible de supprimer l'item.",
                });
            }
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger asChild>
                <button
                    type="button"
                    className="flex w-full items-center justify-start gap-2 text-sm text-destructive"
                    onClick={(e) => e.stopPropagation()}
                >
                    <IconTrash size={16} className="text-destructive" />
                    <span>Supprimer</span>
                </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Êtes vous sûr?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action est irréversible. Cet élément sera supprimé
                        de façon permanente.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>
                        Annuler
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="!bg-destructive !text-destructive-foreground hover:!bg-destructive/90"
                    >
                        {isDeleting ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : null}
                        {isDeleting ? "Suppression..." : "Supprimer"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
