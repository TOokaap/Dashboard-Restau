"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { OpeningHoursDTO, saveOpeningHours } from "@/actions/openingHours";

const DAYS = [
    { label: "Lundi", value: 1 },
    { label: "Mardi", value: 2 },
    { label: "Mercredi", value: 3 },
    { label: "Jeudi", value: 4 },
    { label: "Vendredi", value: 5 },
    { label: "Samedi", value: 6 },
    { label: "Dimanche", value: 0 },
];

function generateTimeOptions(): string[] {
    const times: string[] = [];
    for (let h = 0; h < 24; h++) {
        times.push(`${String(h).padStart(2, "0")}:00`);
        times.push(`${String(h).padStart(2, "0")}:30`);
    }
    return times;
}

const TIME_OPTIONS = generateTimeOptions();

function TimeSelect({
    value,
    onChange,
}: {
    value: string;
    onChange: (v: string) => void;
}) {
    return (
        <Select value={value} onValueChange={onChange}>
            <SelectTrigger className="w-28">
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {TIME_OPTIONS.map((time) => (
                    <SelectItem key={time} value={time}>
                        {time}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

function RangeList({
    label,
    ranges,
    emptyText,
    defaultRange,
    onAdd,
    onUpdate,
    onRemove,
}: {
    label: string;
    ranges: { from: string; to: string }[];
    emptyText: string;
    defaultRange: { from: string; to: string };
    onAdd: () => void;
    onUpdate: (index: number, field: "from" | "to", value: string) => void;
    onRemove: (index: number) => void;
}) {
    return (
        <div className="flex flex-col gap-2">
            <span className="text-sm text-muted-foreground">{label}</span>
            {ranges.length === 0 && (
                <p className="text-sm text-muted-foreground italic">
                    {emptyText}
                </p>
            )}
            {ranges.map((range, index) => (
                <div key={index} className="flex items-center gap-3">
                    <TimeSelect
                        value={range.from}
                        onChange={(v) => onUpdate(index, "from", v)}
                    />
                    <span className="text-muted-foreground">→</span>
                    <TimeSelect
                        value={range.to}
                        onChange={(v) => onUpdate(index, "to", v)}
                    />
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onRemove(index)}
                    >
                        <Trash2 className="size-4 text-destructive" />
                    </Button>
                </div>
            ))}
            <Button
                variant="outline"
                size="sm"
                className="w-fit"
                onClick={onAdd}
            >
                <Plus className="size-4 mr-1" />
                Ajouter une plage
            </Button>
        </div>
    );
}

export function OpeningHoursForm({ hours }: { hours: OpeningHoursDTO[] }) {
    const router = useRouter();
    const [form, setForm] = useState<OpeningHoursDTO[]>(hours);
    const [loading, setLoading] = useState(false);

    function updateDay(dayOfWeek: number, update: Partial<OpeningHoursDTO>) {
        setForm((prev) =>
            prev.map((d) =>
                d.dayOfWeek === dayOfWeek ? { ...d, ...update } : d
            )
        );
    }

    function addRange(
        dayOfWeek: number,
        field: "openingRanges" | "bookableSlots",
        defaultRange: { from: string; to: string }
    ) {
        setForm((prev) =>
            prev.map((d) =>
                d.dayOfWeek === dayOfWeek
                    ? { ...d, [field]: [...d[field], defaultRange] }
                    : d
            )
        );
    }

    function updateRange(
        dayOfWeek: number,
        field: "openingRanges" | "bookableSlots",
        index: number,
        key: "from" | "to",
        value: string
    ) {
        setForm((prev) =>
            prev.map((d) => {
                if (d.dayOfWeek !== dayOfWeek) return d;
                const ranges = [...d[field]];
                ranges[index] = { ...ranges[index], [key]: value };
                return { ...d, [field]: ranges };
            })
        );
    }

    function removeRange(
        dayOfWeek: number,
        field: "openingRanges" | "bookableSlots",
        index: number
    ) {
        setForm((prev) =>
            prev.map((d) => {
                if (d.dayOfWeek !== dayOfWeek) return d;
                return {
                    ...d,
                    [field]: d[field].filter((_, i) => i !== index),
                };
            })
        );
    }

    async function handleSubmit() {
        setLoading(true);
        const result = await saveOpeningHours(form);
        setLoading(false);
        if (result.success) {
            toast.success("Horaires mis à jour.");
            router.refresh();
        } else {
            toast.error(result.error);
        }
    }

    return (
        <Accordion type="multiple" className="flex flex-col gap-2">
            {DAYS.map((day) => {
                const data = form.find((d) => d.dayOfWeek === day.value)!;
                const openingSummary = data.openingRanges
                    .map((r) => `${r.from}–${r.to}`)
                    .join(", ");

                return (
                    <AccordionItem
                        key={day.value}
                        value={String(day.value)}
                        className="border rounded-lg px-4 !border-b"
                    >
                        <AccordionTrigger className="hover:no-underline">
                            <div className="flex items-center gap-3">
                                <span className="font-medium">{day.label}</span>
                                {data.isClosed ? (
                                    <span className="text-xs text-muted-foreground">
                                        Fermé
                                    </span>
                                ) : (
                                    <span className="text-xs text-muted-foreground">
                                        {openingSummary || "Aucun horaire"}
                                        {data.bookableSlots.length > 0 &&
                                            ` · ${
                                                data.bookableSlots.length
                                            } plage${
                                                data.bookableSlots.length > 1
                                                    ? "s"
                                                    : ""
                                            } réservable${
                                                data.bookableSlots.length > 1
                                                    ? "s"
                                                    : ""
                                            }`}
                                    </span>
                                )}
                            </div>
                        </AccordionTrigger>

                        <AccordionContent className="flex flex-col gap-4 pb-4">
                            {/* Switch fermé */}
                            <div className="flex items-center gap-2">
                                <Switch
                                    checked={data.isClosed}
                                    onCheckedChange={(checked) =>
                                        updateDay(day.value, {
                                            isClosed: checked,
                                        })
                                    }
                                />
                                <Label className="text-sm">Fermé ce jour</Label>
                            </div>

                            {!data.isClosed && (
                                <>
                                    {/* Plages d'ouverture */}
                                    <RangeList
                                        label="Plages d'ouverture"
                                        ranges={data.openingRanges}
                                        emptyText="Aucune plage d'ouverture définie"
                                        defaultRange={{
                                            from: "12:00",
                                            to: "14:00",
                                        }}
                                        onAdd={() =>
                                            addRange(
                                                day.value,
                                                "openingRanges",
                                                { from: "12:00", to: "14:00" }
                                            )
                                        }
                                        onUpdate={(i, f, v) =>
                                            updateRange(
                                                day.value,
                                                "openingRanges",
                                                i,
                                                f,
                                                v
                                            )
                                        }
                                        onRemove={(i) =>
                                            removeRange(
                                                day.value,
                                                "openingRanges",
                                                i
                                            )
                                        }
                                    />

                                    <Separator />

                                    {/* Plages réservables */}
                                    <RangeList
                                        label="Plages réservables (optionnel)"
                                        ranges={data.bookableSlots}
                                        emptyText="Toutes les plages d'ouverture sont réservables"
                                        defaultRange={{
                                            from: "12:00",
                                            to: "14:00",
                                        }}
                                        onAdd={() =>
                                            addRange(
                                                day.value,
                                                "bookableSlots",
                                                { from: "12:00", to: "14:00" }
                                            )
                                        }
                                        onUpdate={(i, f, v) =>
                                            updateRange(
                                                day.value,
                                                "bookableSlots",
                                                i,
                                                f,
                                                v
                                            )
                                        }
                                        onRemove={(i) =>
                                            removeRange(
                                                day.value,
                                                "bookableSlots",
                                                i
                                            )
                                        }
                                    />
                                </>
                            )}
                        </AccordionContent>
                    </AccordionItem>
                );
            })}
            <Button onClick={handleSubmit} disabled={loading} className="w-fit">
                Sauvegarder
            </Button>
        </Accordion>
    );
}
