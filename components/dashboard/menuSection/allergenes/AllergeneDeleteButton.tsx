import { deleteGlobalAllergene } from "@/actions/allergene";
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
import { IconTrash } from "@tabler/icons-react";
import { Loader2 } from "lucide-react";
import React, { useState } from "react";
import { toast } from "sonner";

export default function AllergeneDeleteButton({
    allergeneId,
    allergeneLabel,
}: {
    allergeneId: string;
    allergeneLabel: string;
}) {
    const [open, setOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDeletePermanent = async (allergeneId: string) => {
        try {
            const res = await deleteGlobalAllergene(allergeneId);
            if (res.success) {
                toast.success("Allergène supprimé de la base");
                // Optionnel : tu pourrais avoir besoin de rafraîchir la page ou l'état local ici
            }
        } catch (error) {
            toast.error("Erreur lors de la suppression");
        }
    };
    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive  h-8 w-8 absolute right-2 top-0"
                >
                    <IconTrash size={16} />
                </Button>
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
                        onClick={() => {
                            handleDeletePermanent(allergeneId);
                        }}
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
