"use client";

import { publishAllItems } from "@/actions/menu";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { IconEye } from "@tabler/icons-react";
import { Laptop, LoaderCircle, Smartphone } from "lucide-react";
import { useEffect, useRef, useState, useMemo, useTransition } from "react";
import { toast } from "sonner";

export default function PreviewDialog({ siteUrl }: { siteUrl?: string }) {
    const containerRef = useRef<HTMLDivElement>(null);

    const [active, setActive] = useState<"desktop" | "phone">("desktop");
    const [scale, setScale] = useState(1);

    // Dimensions cibles de la preview
    const dimensions = useMemo(
        () => ({
            desktop: { width: 1440, height: 900 },
            phone: { width: 390, height: 844 }, // Ratio iPhone 12/13/14
        }),
        []
    );

    useEffect(() => {
        const updateScale = () => {
            // requestAnimationFrame assure qu'on mesure APRES le prochain rendu
            requestAnimationFrame(() => {
                if (!containerRef.current) return;

                const { width: containerWidth, height: containerHeight } =
                    containerRef.current.getBoundingClientRect();

                // Sécurité : si le dialog est en train de s'ouvrir, les dimensions
                // peuvent être proches de 0. On n'update pas dans ce cas.
                if (containerWidth < 100 || containerHeight < 100) return;

                const targetWidth = dimensions[active].width;
                const targetHeight = dimensions[active].height;

                const scaleW = containerWidth / targetWidth;
                const scaleH = containerHeight / targetHeight;

                // On garde une marge (0.92 au lieu de 0.95 pour plus de sécurité avec les toasts)
                const newScale = Math.min(scaleW, scaleH) * 0.92;

                setScale(newScale);
            });
        };

        const observer = new ResizeObserver(updateScale);
        if (containerRef.current) observer.observe(containerRef.current);

        // Un petit timeout pour forcer un recalcul une fois que l'animation du Dialog est finie
        const timer = setTimeout(updateScale, 300);

        return () => {
            observer.disconnect();
            clearTimeout(timer);
        };
    }, [active, dimensions]);

    //actions
    const [isPending, startTransition] = useTransition();
    const handlePublishAll = () => {
        startTransition(async () => {
            try {
                const res = await publishAllItems();
                if (res.success) {
                    toast.success(res.message);
                    // On pourrait fermer le dialog ici si on voulait
                } else {
                    toast.error(res.error || "Une erreur est survenue");
                }
            } catch (error) {
                toast.error("Erreur de connexion au serveur");
            }
        });
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <IconEye size={18} /> Voir l'aperçu de la carte
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[95vw] w-full lg:max-w-fit h-[90vh] flex flex-col p-0 gap-0 overflow-hidden">
                <DialogHeader className="p-6 border-b shrink-0">
                    <DialogTitle>Aperçu de la carte</DialogTitle>
                    <DialogDescription>
                        Aperçu temps réel de votre carte en mode "Préprod".
                    </DialogDescription>
                </DialogHeader>

                {/* Toolbar */}
                <div className="h-14 bg-muted/30 flex items-center justify-center gap-6 border-b shrink-0">
                    <button
                        onClick={() => setActive("desktop")}
                        className={`flex items-center gap-2 p-2 transition-colors ${
                            active === "desktop"
                                ? "text-blue-600 font-medium"
                                : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        <Laptop size={20} />
                        <span className="text-sm">Desktop</span>
                    </button>
                    <button
                        onClick={() => setActive("phone")}
                        className={`flex items-center gap-2 p-2 transition-colors ${
                            active === "phone"
                                ? "text-blue-600 font-medium"
                                : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        <Smartphone size={20} />
                        <span className="text-sm">Mobile</span>
                    </button>
                </div>

                {/* Zone de Preview */}
                <div
                    ref={containerRef}
                    className="flex-1 relative bg-zinc-100 flex justify-center items-center overflow-hidden p-4"
                >
                    <div
                        style={{
                            width: dimensions[active].width,
                            height: dimensions[active].height,
                            transform: `scale(${scale})`,
                            transformOrigin: "center center",
                        }}
                        className="shadow-2xl bg-white rounded-md overflow-hidden shrink-0 transition-all duration-300"
                    >
                        {/* <iframe
                            src="/menu/?preview=true"
                            className="w-full h-full border-0"
                            title="Preview"
                        /> */}
                        {/* Si on force pas le params preview=true sur chaque click, si on change d'onglet dans la preview, on perd le params
                        donc on voit la page "publique", pas la preview */}
                        <iframe
                            src={`${siteUrl}/menu/?preview=true`}
                            className="w-full h-full border-0"
                            title="Preview"
                            onLoad={(e) => {
                                const iframe = e.currentTarget;
                                try {
                                    const iframeDocument =
                                        iframe.contentDocument;
                                    if (!iframeDocument) return;

                                    iframeDocument.addEventListener(
                                        "click",
                                        (event) => {
                                            const link = (
                                                event.target as HTMLElement
                                            ).closest("a");
                                            if (!link) return;

                                            const href =
                                                link.getAttribute("href");
                                            if (
                                                !href ||
                                                href.startsWith("http")
                                            )
                                                return;

                                            event.preventDefault();
                                            const url = new URL(
                                                href,
                                                window.location.origin
                                            );
                                            url.searchParams.set(
                                                "preview",
                                                "true"
                                            );
                                            iframe.src = url.toString();
                                        }
                                    );
                                } catch {
                                    // Cross-origin : rien à faire
                                }
                            }}
                        />
                    </div>
                </div>

                <DialogFooter className="p-4 border-t shrink-0 bg-white">
                    <DialogClose asChild>
                        <Button variant="ghost" disabled={isPending}>
                            Annuler
                        </Button>
                    </DialogClose>
                    <Button
                        onClick={handlePublishAll}
                        disabled={isPending}
                        className="gap-2"
                    >
                        {isPending ? (
                            <LoaderCircle className="animate-spin" size={16} />
                        ) : null}
                        {isPending
                            ? "Publication..."
                            : "Sauvegarder et tout publier"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
