"use client";

import { deleteNews } from "@/actions/news";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import UpdateNews from "./UpdateNews";
import { IconPencil } from "@tabler/icons-react";
import { useState } from "react";
import { DeleteNewsButton } from "./btn/DeleteNewsButton";
import { newsItem } from "@/models/news.schema";

export default function NewsActions({ item }: { item: newsItem }) {
    const [isUpdateOpen, setIsUpdateOpen] = useState(false);
    return (
        <>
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
                    <DropdownMenuItem className="gap-2">
                        <Eye size={16} /> Voir sur le site
                    </DropdownMenuItem>

                    {/* <DropdownMenuItem
                        className="gap-2"
                        onSelect={() => setIsUpdateOpen(true)}
                    >
                        <IconPencil size={18} /> Modifier
                    </DropdownMenuItem> */}

                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                        <DeleteNewsButton id={item._id} />
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    );
}
