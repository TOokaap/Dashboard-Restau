"use client";
import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { toggleFeatured } from "@/actions/menu";
import { toast } from "sonner";
import { menuItem } from "@/models/menu.schema";

export function FeaturedButton({ item }: { item: menuItem }) {
    const [isFeatured, setIsFeatured] = useState(item.isFeatured);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setIsFeatured(item.isFeatured);
    }, [item.isFeatured]);

    const handleClick = async () => {
        if (item.isPublished) {
            setLoading(true);
            setIsFeatured(!isFeatured);
            await toggleFeatured(item._id, !isFeatured);
            setLoading(false);
        } else {
            toast.error(
                "Publiez d'abord cet élément pour le définir en suggestion."
            );
        }
    };

    return (
        <button
            onClick={handleClick}
            disabled={loading}
            className="p-1 rounded hover:bg-muted transition-colors"
        >
            <Star
                className={`h-4 w-4 transition-colors ${
                    isFeatured
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted-foreground"
                }`}
            />
        </button>
    );
}
