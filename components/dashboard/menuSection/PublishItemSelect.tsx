"use client";

import * as React from "react";
import { Field } from "@/components/ui/field";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { updateIsPublished } from "@/actions/menu";
import { toast } from "sonner";
import { CloudSync, CloudUpload, SquircleDashed } from "lucide-react";
import { menuItem } from "@/models/menu.schema";

export function PublishItemSelect({ item }: { item: menuItem }) {
    const [loading, setLoading] = React.useState(false);

    const currentValue = !item.isPublished
        ? "draft"
        : item.hasPendingChanges
        ? "pending"
        : "published";

    const handleValueChange = async (value: string) => {
        if (value === "pending") return;

        setLoading(true);
        try {
            const res = await updateIsPublished(
                item._id,
                value as "draft" | "published"
            );
            if (res.success) {
                toast.success(
                    value === "published"
                        ? "Article publié sur le site"
                        : "Article retiré du site"
                );
            }
        } catch (error) {
            toast.error("Erreur lors de la mise à jour");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Field className="w-fit">
            <Select
                value={currentValue}
                onValueChange={handleValueChange}
                disabled={loading}
            >
                <SelectTrigger className="w-fit">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        <SelectItem value="published">
                            <CloudUpload size={16} className="text-green-500" />
                            <span className="fill-green-500 dark:fill-green-400">
                                {item.isPublished ? "Publié" : "Publier"}
                            </span>
                        </SelectItem>
                        <SelectItem value="draft">
                            <SquircleDashed
                                size={16}
                                className="text-orange-500"
                            />
                            <span className="fill-orange-500 dark:fill-orange-400">
                                Brouillon
                            </span>
                        </SelectItem>
                        {item.hasPendingChanges && item.isPublished && (
                            <SelectItem
                                value="pending"
                                className="text-blue-500 font-medium"
                            >
                                <CloudSync
                                    size={16}
                                    className="text-blue-500"
                                />
                                <span className="text-blue-500">
                                    En attente de synchro
                                </span>
                            </SelectItem>
                        )}
                    </SelectGroup>
                </SelectContent>
            </Select>
        </Field>
    );
}
