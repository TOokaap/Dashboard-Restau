"use client";

import { useDraggable } from "@dnd-kit/core";
import { TableShape } from "@/lib/models/table.schema";
import { cn } from "@/lib/utils";
import { CELL_SIZE } from "./ZoneGrid";

const PRESETS: {
    id: string;
    shape: TableShape;
    label: string;
    sub: string;
    colSpan: number;
    rowSpan: number;
}[] = [
    {
        id: "palette-0",
        shape: "square",
        label: "Carrée",
        sub: "1×1",
        colSpan: 1,
        rowSpan: 1,
    },
    {
        id: "palette-1",
        shape: "round",
        label: "Ronde",
        sub: "1×1",
        colSpan: 1,
        rowSpan: 1,
    },
    {
        id: "palette-2",
        shape: "rectangle",
        label: "Rectangle",
        sub: "2×1",
        colSpan: 2,
        rowSpan: 1,
    },
    {
        id: "palette-3",
        shape: "rectangle",
        label: "Grande",
        sub: "2×2",
        colSpan: 2,
        rowSpan: 2,
    },
];

function PaletteItem({
    id,
    shape,
    label,
    sub,
    colSpan,
    rowSpan,
}: (typeof PRESETS)[0]) {
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id,
        data: { type: "new", shape, colSpan, rowSpan },
    });

    return (
        <div
            ref={setNodeRef}
            {...attributes}
            {...listeners}
            className={cn(
                "flex flex-col items-center justify-center bg-card border-2 border-border cursor-grab active:cursor-grabbing select-none text-xs font-medium hover:border-primary/50 transition-colors",
                shape === "round" ? "rounded-full" : "rounded-md",
                isDragging && "opacity-40"
            )}
            style={{ width: CELL_SIZE, height: CELL_SIZE }}
        >
            <span className="leading-tight">{label}</span>
            <span className="text-muted-foreground text-[10px]">{sub}</span>
        </div>
    );
}

export default function TablePalette() {
    return (
        <div
            className="flex flex-col gap-2 shrink-0"
            style={{ width: CELL_SIZE }}
        >
            <p className="text-xs font-medium text-muted-foreground text-center">
                Tables
            </p>
            {PRESETS.map((preset) => (
                <PaletteItem key={preset.id} {...preset} />
            ))}
        </div>
    );
}
