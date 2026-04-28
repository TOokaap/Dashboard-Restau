"use client";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { MoreHorizontal, Pencil } from "lucide-react";

import { useState } from "react";

import { EditPhotoButton } from "./btn/EditPhotoButton";
import { DeletePhotoButton } from "./btn/DeletePhotoButton";
import UpdatePhoto from "./UpdateGallery";
import { photoItem } from "@/models/photo.schema";

export default function GalleryActions({ item }: { item: photoItem }) {
    const [isUpdateOpen, setIsUpdateOpen] = useState(false);
    return (
        <>
            <UpdatePhoto
                open={isUpdateOpen}
                setOpen={setIsUpdateOpen}
                item={item}
            />
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0"
                    >
                        <MoreHorizontal size={20} />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    <EditPhotoButton item={item} />

                    <DropdownMenuItem
                        className="gap-2"
                        onSelect={() => setIsUpdateOpen(true)}
                    >
                        <Pencil size={16} /> Modifier
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                        <DeletePhotoButton id={item._id.toString()} />
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    );
}
