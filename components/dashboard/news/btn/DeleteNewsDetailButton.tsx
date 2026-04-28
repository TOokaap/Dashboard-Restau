"use client";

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
import { Loader2, Trash2 } from "lucide-react";
import { deleteNews } from "@/actions/news";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconTrash } from "@tabler/icons-react";

export function DeleteNewsDetailButton({ id }: { id: string }) {
    const router = useRouter();

    const [open, setOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    // const handleDelete = async () => {
    //     if (confirm("Supprimer définitivement cet article ?")) {
    //         const result = await deleteNews(id);
    //         if (result) {
    //             toast.success("Article supprimé.");
    //             router.push("/admin/news"); // Redirige après suppression
    //             router.refresh();
    //         }
    //     }
    // };

    const handleDelete = async (e: React.MouseEvent) => {
        e.preventDefault();
        setIsDeleting(true);

        const result = await deleteNews(id);

        try {
            if (result.success) {
                toast.success("Article supprimé.");
                setOpen(false);
                router.push("/news"); // Redirige après suppression
                router.refresh();
            } else {
                toast.error("Erreur", {
                    description: "Impossible de supprimer l'article.",
                });
            }
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger asChild>
                <Button
                    variant="destructive"
                    onClick={(e) => e.stopPropagation()}
                >
                    <IconTrash size={16} className="text-white" />
                    <span>Supprimer l'article</span>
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
