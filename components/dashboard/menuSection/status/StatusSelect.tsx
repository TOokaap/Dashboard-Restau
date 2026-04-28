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
import { IconCircleCheckFilled, IconCircleXFilled } from "@tabler/icons-react";
import { updateAvailability } from "@/actions/menu";
import { toast } from "sonner";
import { menuItem } from "@/models/menu.schema";

export function StatusSelect({ item }: { item: menuItem }) {
    const [loading, setLoading] = React.useState(false);

    const handleValueChange = async (value: string) => {
        setLoading(true);
        const newStatus = value === "true";

        try {
            const res = await updateAvailability(item._id, newStatus);
            if (res.success) {
                toast.success("Statut mis à jour");
            } else {
                throw new Error();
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
                defaultValue={item.isAvailable ? "true" : "false"}
                onValueChange={handleValueChange}
                disabled={loading}
            >
                <SelectTrigger className="w-fit">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        <SelectItem value="true">
                            <IconCircleCheckFilled
                                size={16}
                                className="fill-green-500 dark:fill-green-400"
                            />
                            Dispo
                        </SelectItem>
                        <SelectItem value="false">
                            <IconCircleXFilled
                                size={16}
                                className="fill-red-500 dark:fill-red-400"
                            />
                            Non dispo
                        </SelectItem>
                    </SelectGroup>
                </SelectContent>
            </Select>
        </Field>
    );
}
