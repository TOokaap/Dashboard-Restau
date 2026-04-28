"use client";

import { IReservationAdmin } from "@/actions/reservation";
import { TableDTO } from "@/actions/table";
import { ZoneDTO } from "@/actions/zone";
import { IconCheck, IconUser } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

const CELL_SIZE = 64;

const TABLE_STATUS: Record<
    IReservationAdmin["status"] | "free",
    { bg: string; border: string; text: string }
> = {
    confirmed: {
        bg: "bg-green-500",
        border: "border-green-600",
        text: "text-white",
    },
    pending_confirm: {
        bg: "bg-orange-400",
        border: "border-orange-500",
        text: "text-white",
    },
    pending_email: {
        bg: "bg-slate-400",
        border: "border-slate-500",
        text: "text-white",
    },
    refused: { bg: "bg-red-400", border: "border-red-500", text: "text-white" },
    cancelled: {
        bg: "bg-gray-200",
        border: "border-gray-300",
        text: "text-gray-500",
    },
    free: { bg: "bg-card", border: "border-border", text: "text-foreground" },
};

function ReadOnlyTable({
    table,
    reservation,
    onSelect,
    isAssignMode,
    isSelected,
    onToggleSelect,
    isOriginal,
}: {
    table: TableDTO;
    reservation: IReservationAdmin | undefined;
    onSelect: () => void;
    isAssignMode?: boolean;
    isSelected?: boolean;
    onToggleSelect?: () => void;
    isOriginal?: boolean;
}) {
    const isOccupied = !!reservation;
    const isAssignable = isAssignMode && !isOccupied;
    const status = reservation
        ? TABLE_STATUS[reservation.status]
        : TABLE_STATUS.free;
    const fusionCount = reservation?.tableIds.length ?? 0;
    const isFusion = !!reservation && reservation.tableIds.length > 1;

    return (
        <div
            onClick={
                isSelected
                    ? onToggleSelect
                    : isAssignable
                    ? onToggleSelect
                    : isOccupied
                    ? onSelect
                    : undefined
            }
            className={cn(
                "w-full h-full flex flex-col items-center justify-center text-xs font-medium border-2 select-none transition-all",
                isFusion ? "border-4" : "border-2",
                table.shape === "round" ? "rounded-full" : "rounded-md",
                isSelected
                    ? "bg-primary/10 border-primary text-primary cursor-pointer"
                    : isOriginal && isAssignMode
                    ? "bg-muted/60 border-dashed border-muted-foreground/40 text-muted-foreground cursor-pointer hover:bg-muted"
                    : isAssignMode && isOccupied
                    ? cn(
                          status.bg,
                          isFusion
                              ? "border-violet-500 dark:border-violet-400"
                              : status.border,
                          status.text,
                          "opacity-40"
                      )
                    : isAssignable
                    ? "bg-green-50 dark:bg-green-950/30 border-green-400 dark:border-green-700 text-green-700 dark:text-green-300 cursor-pointer hover:bg-green-100"
                    : cn(
                          status.bg,
                          isFusion
                              ? "border-violet-500 dark:border-violet-400"
                              : status.border,
                          status.text,
                          isOccupied && "cursor-pointer hover:opacity-80"
                      )
            )}
        >
            {isSelected ? (
                <>
                    <IconCheck size={14} className="shrink-0" />
                    <span className="truncate max-w-[90%] px-1 text-center leading-tight text-[10px] mt-0.5">
                        {table.name}
                    </span>
                </>
            ) : isOriginal && isAssignMode ? (
                <>
                    <span className="truncate max-w-[90%] px-1 text-center leading-tight">
                        {table.name}
                    </span>
                    <span className="text-[10px] opacity-60">ancienne</span>
                </>
            ) : isFusion ? (
                <>
                    <span className="truncate max-w-[90%] px-1 text-center leading-tight">
                        {table.name}
                    </span>
                    <span className="truncate max-w-[90%] px-1 text-center leading-tight font-medium text-[11px]">
                        {reservation.lastName}
                    </span>
                    <span className="text-[9px] opacity-70">
                        ×{reservation.tableIds.length} tables
                    </span>
                </>
            ) : (
                <>
                    <span className="truncate max-w-[90%] px-1 text-center leading-tight">
                        {isAssignable ? "+" : table.name}
                    </span>
                    {!isAssignable &&
                        (reservation ? (
                            <span className="text-[10px] opacity-80 truncate max-w-[90%] px-1 text-center flex items-center gap-0.5 justify-center">
                                {reservation.tableSource === "client" && (
                                    <IconUser
                                        size={9}
                                        className="shrink-0 opacity-70"
                                    />
                                )}
                                {reservation.lastName}
                                {fusionCount > 1 && ` ×${fusionCount}`}
                            </span>
                        ) : (
                            <span className="text-[10px] opacity-40">
                                {table.maxCapacity}p
                            </span>
                        ))}
                </>
            )}
        </div>
    );
}

export function ReadOnlyGrid({
    zone,
    tables,
    tableReservationMap,
    onSelectReservation,
    isAssignMode,
    selectedTableIds,
    onToggleTable,
    originalTableIds = [],
}: {
    zone: ZoneDTO;
    tables: TableDTO[];
    tableReservationMap: Record<string, IReservationAdmin>;
    onSelectReservation: (r: IReservationAdmin) => void;
    isAssignMode?: boolean;
    selectedTableIds?: string[];
    onToggleTable?: (tableId: string) => void;
    originalTableIds?: string[];
}) {
    return (
        <div className="relative bg-muted/20 rounded-lg border inline-block">
            <div
                className="grid"
                style={{
                    gridTemplateColumns: `repeat(${zone.gridCols}, ${CELL_SIZE}px)`,
                    gridTemplateRows: `repeat(${zone.gridRows}, ${CELL_SIZE}px)`,
                    width: zone.gridCols * CELL_SIZE,
                    height: zone.gridRows * CELL_SIZE,
                }}
            >
                {Array.from({ length: zone.gridRows * zone.gridCols }).map(
                    (_, i) => (
                        <div
                            key={i}
                            className="border border-dashed border-border/30"
                            style={{ width: CELL_SIZE, height: CELL_SIZE }}
                        />
                    )
                )}
            </div>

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
                        <ReadOnlyTable
                            table={table}
                            reservation={tableReservationMap[table._id]}
                            onSelect={() => {
                                const r = tableReservationMap[table._id];
                                if (r) onSelectReservation(r);
                            }}
                            isAssignMode={isAssignMode}
                            isSelected={selectedTableIds?.includes(table._id)}
                            onToggleSelect={() => onToggleTable?.(table._id)}
                            isOriginal={originalTableIds.includes(table._id)}
                        />
                    </div>
                ))}
            </div>

            {tables.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <p className="text-sm text-muted-foreground">
                        Aucune table dans cette zone
                    </p>
                </div>
            )}
        </div>
    );
}
