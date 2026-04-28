"use client";

import { useState, useEffect } from "react";
import { TableDTO } from "@/app/actions/table";
import { TableShape } from "@/lib/models/table.schema";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { IconX, IconRotateClockwise, IconTrash } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

const SIZE_PRESETS = [
    { label: "1×1", colSpan: 1, rowSpan: 1 },
    { label: "2×1", colSpan: 2, rowSpan: 1 },
    { label: "1×2", colSpan: 1, rowSpan: 2 },
    { label: "2×2", colSpan: 2, rowSpan: 2 },
    { label: "3×1", colSpan: 3, rowSpan: 1 },
    { label: "1×3", colSpan: 1, rowSpan: 3 },
];

export default function TablePropertiesPanel({
    table,
    onUpdate,
    onResize,
    onDelete,
    onClose,
}: {
    table: TableDTO;
    onUpdate: (data: Partial<Omit<TableDTO, "_id">>) => void;
    onResize: (colSpan: number, rowSpan: number) => boolean;
    onDelete: () => void;
    onClose: () => void;
}) {
    const [form, setForm] = useState(table);

    useEffect(() => {
        setForm(table);
    }, [table._id]);

    function patch<K extends keyof TableDTO>(key: K, value: TableDTO[K]) {
        setForm((prev) => ({ ...prev, [key]: value }));
        onUpdate({ [key]: value });
    }

    function handleRotate() {
        const success = onResize(form.rowSpan, form.colSpan);
        if (success) {
            setForm((prev) => ({
                ...prev,
                colSpan: prev.rowSpan,
                rowSpan: prev.colSpan,
            }));
        }
    }

    return (
        <div className="w-56 shrink-0 border-l pl-4 flex flex-col gap-4 overflow-y-auto">
            <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Propriétés</p>
                <button
                    onClick={onClose}
                    className="text-muted-foreground hover:text-foreground"
                >
                    <IconX size={16} />
                </button>
            </div>

            <div className="flex flex-col gap-2">
                <Label htmlFor="t-name">Nom</Label>
                <Input
                    id="t-name"
                    value={form.name}
                    onChange={(e) => patch("name", e.target.value)}
                />
            </div>

            <div className="flex flex-col gap-2">
                <Label>Forme</Label>
                <Select
                    value={form.shape}
                    onValueChange={(v) => patch("shape", v as TableShape)}
                >
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="square">Carrée</SelectItem>
                        <SelectItem value="round">Ronde</SelectItem>
                        <SelectItem value="rectangle">Rectangle</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="flex gap-2">
                <div className="flex flex-col gap-2 flex-1">
                    <Label htmlFor="t-min">Min pers.</Label>
                    <Input
                        id="t-min"
                        type="number"
                        min={1}
                        value={form.minCapacity}
                        onChange={(e) =>
                            patch("minCapacity", Number(e.target.value))
                        }
                    />
                </div>
                <div className="flex flex-col gap-2 flex-1">
                    <Label htmlFor="t-max">Max pers.</Label>
                    <Input
                        id="t-max"
                        type="number"
                        min={1}
                        value={form.maxCapacity}
                        onChange={(e) =>
                            patch("maxCapacity", Number(e.target.value))
                        }
                    />
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <Label>Taille</Label>
                <div className="flex flex-wrap gap-1">
                    {SIZE_PRESETS.map((preset) => (
                        <button
                            key={preset.label}
                            onClick={() => {
                                const success = onResize(
                                    preset.colSpan,
                                    preset.rowSpan
                                );
                                if (success) {
                                    setForm((prev) => ({
                                        ...prev,
                                        colSpan: preset.colSpan,
                                        rowSpan: preset.rowSpan,
                                    }));
                                }
                            }}
                            className={cn(
                                "px-2 py-1 text-xs rounded border transition-colors",
                                form.colSpan === preset.colSpan &&
                                    form.rowSpan === preset.rowSpan
                                    ? "bg-primary text-primary-foreground border-primary"
                                    : "border-border hover:border-primary/50"
                            )}
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRotate}
                    className="gap-1 w-fit"
                >
                    <IconRotateClockwise size={14} />
                    Rotation
                </Button>
            </div>

            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                    <Label>Active</Label>
                    <p className="text-xs text-muted-foreground">
                        Table réservable
                    </p>
                </div>
                <Switch
                    checked={form.isActive}
                    onCheckedChange={(v) => patch("isActive", v)}
                />
            </div>

            <Button
                variant="destructive"
                size="sm"
                onClick={onDelete}
                className="gap-1 mt-auto"
            >
                <IconTrash size={14} />
                Supprimer
            </Button>
        </div>
    );
}
