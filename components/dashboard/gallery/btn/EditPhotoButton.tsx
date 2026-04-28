"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import UpdatePhoto from "../UpdateGallery";

export function EditPhotoButton({ item }: { item: any }) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <UpdatePhoto open={open} setOpen={setOpen} item={item} />
        </>
    );
}
