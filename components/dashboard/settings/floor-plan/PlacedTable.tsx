"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { TableDTO } from "@/app/actions/table";
import { cn } from "@/lib/utils";
import { CELL_SIZE } from "./ZoneGrid";

const CHAIR_THICKNESS = 5;
const CHAIR_LENGTH = 14;
const CHAIR_GAP = 2;

interface ChairData {
    style: React.CSSProperties;
}

function getChairPositions(
    maxCapacity: number,
    colSpan: number,
    rowSpan: number
): ChairData[] {
    const tableW = colSpan * CELL_SIZE - 8;
    const tableH = rowSpan * CELL_SIZE - 8;

    // Nombre max de chaises par côté selon les proportions de la table
    const maxTop = colSpan;
    const maxBottom = colSpan;
    const maxLeft = rowSpan;
    const maxRight = rowSpan;

    // Distribution : on remplit dans l'ordre top → bottom → left → right
    const counts = { top: 0, bottom: 0, left: 0, right: 0 };
    let remaining = maxCapacity;

    while (remaining > 0) {
        const before = remaining;
        if (counts.top < maxTop && remaining > 0) {
            counts.top++;
            remaining--;
        }
        if (counts.bottom < maxBottom && remaining > 0) {
            counts.bottom++;
            remaining--;
        }
        if (counts.left < maxLeft && remaining > 0) {
            counts.left++;
            remaining--;
        }
        if (counts.right < maxRight && remaining > 0) {
            counts.right++;
            remaining--;
        }
        if (remaining === before) break;
    }

    const chairs: ChairData[] = [];

    // Côtés horizontaux (top / bottom)
    const placeH = (count: number, isTop: boolean) => {
        for (let i = 0; i < count; i++) {
            const x = (tableW / (count + 1)) * (i + 1) - CHAIR_LENGTH / 2;
            chairs.push({
                style: {
                    position: "absolute",
                    width: CHAIR_LENGTH,
                    height: CHAIR_THICKNESS,
                    left: x,
                    ...(isTop
                        ? {
                              top: -(CHAIR_THICKNESS + CHAIR_GAP),
                              borderRadius: "3px 3px 1px 1px",
                          }
                        : {
                              bottom: -(CHAIR_THICKNESS + CHAIR_GAP),
                              borderRadius: "1px 1px 3px 3px",
                          }),
                },
            });
        }
    };

    // Côtés verticaux (left / right)
    const placeV = (count: number, isLeft: boolean) => {
        for (let i = 0; i < count; i++) {
            const y = (tableH / (count + 1)) * (i + 1) - CHAIR_LENGTH / 2;
            chairs.push({
                style: {
                    position: "absolute",
                    width: CHAIR_THICKNESS,
                    height: CHAIR_LENGTH,
                    top: y,
                    ...(isLeft
                        ? {
                              left: -(CHAIR_THICKNESS + CHAIR_GAP),
                              borderRadius: "3px 1px 1px 3px",
                          }
                        : {
                              right: -(CHAIR_THICKNESS + CHAIR_GAP),
                              borderRadius: "1px 3px 3px 1px",
                          }),
                },
            });
        }
    };

    placeH(counts.top, true);
    placeH(counts.bottom, false);
    placeV(counts.left, true);
    placeV(counts.right, false);

    return chairs;
}

export default function PlacedTable({
    table,
    isSelected,
    onSelect,
}: {
    table: TableDTO;
    isSelected: boolean;
    onSelect: (e: React.MouseEvent) => void;
}) {
    const { attributes, listeners, setNodeRef, transform, isDragging } =
        useDraggable({
            id: `table-${table._id}`,
            data: {
                type: "existing",
                shape: table.shape,
                colSpan: table.colSpan,
                rowSpan: table.rowSpan,
                tableId: table._id,
            },
        });

    const chairs = getChairPositions(
        table.maxCapacity,
        table.colSpan,
        table.rowSpan
    );

    return (
        <div
            ref={setNodeRef}
            {...attributes}
            {...listeners}
            onClick={onSelect}
            style={{
                transform: CSS.Translate.toString(transform),
                overflow: "visible",
            }}
            className="relative w-full h-full cursor-grab active:cursor-grabbing"
        >
            {/* Chaises — masquées pendant le drag */}
            {!isDragging &&
                chairs.map((chair, i) => (
                    <div
                        key={i}
                        className="bg-muted-foreground/35"
                        style={chair.style}
                    />
                ))}

            {/* Table */}
            <div
                className={cn(
                    "w-full h-full flex flex-col items-center justify-center select-none text-xs font-medium transition-colors",
                    table.shape === "round" ? "rounded-full" : "rounded-md",
                    isSelected
                        ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-1"
                        : "bg-card border-2 border-border hover:border-primary/60 text-foreground",
                    !table.isActive && "opacity-40",
                    isDragging && "invisible"
                )}
            >
                <span className="truncate max-w-[90%] text-center leading-tight px-1">
                    {table.name}
                </span>
                <span className="opacity-60 text-[10px]">
                    {table.minCapacity === table.maxCapacity
                        ? `${table.maxCapacity}p`
                        : `${table.minCapacity}–${table.maxCapacity}p`}
                </span>
            </div>
        </div>
    );
}
