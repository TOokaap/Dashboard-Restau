"use client";

import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Printer, QrCode } from "lucide-react";

export function QRCodeGenerator({
    restaurantSlug,
}: {
    restaurantSlug: string;
}) {
    const printRef = useRef<HTMLDivElement>(null);

    const [menuUrl, setMenuUrl] = useState("");

    useEffect(() => {
        // Ce code ne tourne que côté client
        setMenuUrl(`${window.location.origin}/menu`);
    }, []);

    const handlePrint = () => {
        window.print();
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <QrCode size={18} /> QR Code Menu
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                    <DialogTitle>QR Code de votre carte</DialogTitle>
                </DialogHeader>

                {/* Zone de prévisualisation et impression */}
                <div
                    className="flex flex-col items-center justify-center p-6 space-y-6"
                    id="printable-qr"
                >
                    <div className="bg-white p-4 rounded-xl border-4 border-primary shadow-sm">
                        <QRCodeSVG
                            value={menuUrl}
                            size={200}
                            level="H"
                            includeMargin={false}
                            imageSettings={{
                                src: "/latte.jpg", // Ton logo dans le dossier public
                                x: undefined,
                                y: undefined,
                                height: 40,
                                width: 40,
                                excavate: true, // "Creuse" le QR code derrière le logo pour une meilleure lecture
                            }}
                        />
                    </div>

                    <div className="text-center space-y-2">
                        <p className="text-sm font-medium">
                            Scannez pour voir la carte
                        </p>
                        <p className="text-xs text-muted-foreground break-all">
                            {menuUrl}
                        </p>
                    </div>
                </div>

                <Button onClick={handlePrint} className="w-full gap-2">
                    <Printer size={18} /> Imprimer le QR Code
                </Button>
            </DialogContent>
        </Dialog>
    );
}
