"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import UpdateNews from "../UpdateNews";

export function EditNewsButton({ item }: { item: any }) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <UpdateNews open={open} setOpen={setOpen} item={item} />
            <Button className="gap-2" onClick={() => setOpen(true)}>
                <Pencil size={16} /> Modifier l'article
            </Button>
        </>
    );
}
