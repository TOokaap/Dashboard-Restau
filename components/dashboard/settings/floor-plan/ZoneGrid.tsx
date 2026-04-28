"use client";

import { useDroppable } from "@dnd-kit/core";
import { ZoneDTO } from "@/app/actions/zone";
import { TableDTO } from "@/app/actions/table";
import PlacedTable from "./PlacedTable";
import { DragInfo } from "./FloorPlanEditor";
import { cn } from "@/lib/utils";

export const CELL_SIZE = 64;

function GridCell({
    col,
    row,
    highlight,
}: {
    col: number;
    row: number;
    highlight: "valid" | "invalid" | "none";
}) {
    const { setNodeRef } = useDroppable({ id: `cell-${col}-${row}` });

    return (
        <div
            ref={setNodeRef}
            className={cn(
                "border border-dashed border-border/40 transition-colors",
                highlight === "valid" && "bg-primary/10 border-primary/50",
                highlight === "invalid" &&
                    "bg-destructive/10 border-destructive/50"
            )}
            style={{ width: CELL_SIZE, height: CELL_SIZE }}
        />
    );
}

export default function ZoneGrid({
    zone,
    tables,
    selectedTableId,
    dragInfo,
    hoverCell,
    isValidDrop,
    onSelectTable,
}: {
    zone: ZoneDTO;
    tables: TableDTO[];
    selectedTableId: string | null;
    dragInfo: DragInfo | null;
    hoverCell: { col: number; row: number } | null;
    isValidDrop: boolean;
    onSelectTable: (id: string | null) => void;
}) {
    const highlightedCells = new Set<string>();
    if (hoverCell && dragInfo) {
        for (let c = hoverCell.col; c < hoverCell.col + dragInfo.colSpan; c++) {
            for (
                let r = hoverCell.row;
                r < hoverCell.row + dragInfo.rowSpan;
                r++
            ) {
                if (
                    c >= 0 &&
                    r >= 0 &&
                    c < zone.gridCols &&
                    r < zone.gridRows
                ) {
                    highlightedCells.add(`${c}-${r}`);
                }
            }
        }
    }

    return (
        <div
            className="relative bg-muted/20 rounded-lg border inline-block"
            onClick={() => onSelectTable(null)}
        >
            <div
                className="grid"
                style={{
                    gridTemplateColumns: `repeat(${zone.gridCols}, ${CELL_SIZE}px)`,
                    gridTemplateRows: `repeat(${zone.gridRows}, ${CELL_SIZE}px)`,
                    width: zone.gridCols * CELL_SIZE,
                    height: zone.gridRows * CELL_SIZE,
                }}
            >
                {Array.from({ length: zone.gridRows }).map((_, row) =>
                    Array.from({ length: zone.gridCols }).map((_, col) => (
                        <GridCell
                            key={`${col}-${row}`}
                            col={col}
                            row={row}
                            highlight={
                                highlightedCells.has(`${col}-${row}`)
                                    ? isValidDrop
                                        ? "valid"
                                        : "invalid"
                                    : "none"
                            }
                        />
                    ))
                )}
            </div>

            {/* Message état vide */}
            {tables.length === 0 && !dragInfo && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <p className="text-sm text-muted-foreground text-center leading-relaxed">
                        Glissez une table depuis la palette
                        <br />
                        pour commencer
                    </p>
                </div>
            )}

            <div className="absolute inset-0 pointer-events-none">
                {tables.map((table) => (
                    <div
                        key={table._id}
                        className="absolute pointer-events-auto"
                        style={{
                            left: table.col * CELL_SIZE,
                            top: table.row * CELL_SIZE,
                            width: table.colSpan * CELL_SIZE,
                            height: table.rowSpan * CELL_SIZE,
                            padding: 4,
                        }}
                    >
                        <PlacedTable
                            table={table}
                            isSelected={table._id === selectedTableId}
                            onSelect={(e) => {
                                e.stopPropagation();
                                onSelectTable(table._id);
                            }}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
