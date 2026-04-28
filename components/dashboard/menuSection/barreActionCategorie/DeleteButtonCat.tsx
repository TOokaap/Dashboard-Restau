"use client";

import { Button } from "@/components/ui/button";
import { IconTrash } from "@tabler/icons-react";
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
import { deleteCategory } from "@/actions/category";

// Ajout de isSub dans les props
export function DeleteButtonCat({
    cat,
    isSub = false,
}: {
    cat: any;
    isSub?: boolean;
}) {
    const [open, setOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async (e: React.MouseEvent) => {
        e.preventDefault();
        setIsDeleting(true);

        try {
            const result = await deleteCategory(cat._id.toString());
            if (result.success) {
                toast.success("Supprimé !", {
                    description: `${cat.name} a été retiré de la carte.`,
                });
                setOpen(false);
            } else {
                toast.error("Erreur", {
                    description:
                        result.message || "Impossible de supprimer l'item.",
                });
            }
        } catch (error) {
            toast.error("Erreur technique");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                    <IconTrash size={14} className="mr-1" /> Supprimer
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        Supprimer {isSub ? "la sous-catégorie" : "la catégorie"}{" "}
                        "{cat.name}" ?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action est irréversible.
                        <br />
                        <br />
                        {isSub ? (
                            // Message spécifique pour une SOUS-CATÉGORIE
                            <>
                                Tous les{" "}
                                <span className="font-bold text-foreground">
                                    articles de menu
                                </span>{" "}
                                liés à cette sous-catégorie seront{" "}
                                <span className="font-bold text-destructive">
                                    définitivement supprimés
                                </span>
                                .
                            </>
                        ) : (
                            // Message spécifique pour une CATÉGORIE PARENTE
                            <>
                                Toutes les{" "}
                                <span className="font-bold text-foreground">
                                    sous-catégories
                                </span>{" "}
                                et tous les
                                <span className="font-bold text-foreground">
                                    {" "}
                                    articles
                                </span>{" "}
                                liés à "{cat.name}" seront{" "}
                                <span className="font-bold text-destructive">
                                    définitivement supprimés
                                </span>
                                .
                            </>
                        )}
                        <br />
                        <br />
                        Conseil : Déplacez vos articles vers une autre section
                        si vous souhaitez les conserver.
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
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Suppression...
                            </>
                        ) : (
                            "Confirmer la suppression"
                        )}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
