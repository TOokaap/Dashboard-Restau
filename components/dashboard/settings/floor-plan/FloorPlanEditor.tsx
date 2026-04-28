"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useEffect } from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { IconAlertTriangle } from "@tabler/icons-react";

import {
    DndContext,
    DragEndEvent,
    DragStartEvent,
    DragOverlay,
    closestCenter,
    pointerWithin,
} from "@dnd-kit/core";
import { DragMoveEvent } from "@dnd-kit/core";
import {
    SortableContext,
    horizontalListSortingStrategy,
    arrayMove,
} from "@dnd-kit/sortable";
import {
    ZoneDTO,
    createZone,
    updateZone,
    deleteZone,
    reorderZones,
} from "@/actions/zone";
import {
    TableDTO,
    createTable,
    updateTable,
    deleteTable,
    saveZoneTables,
} from "@/actions/table";

import { useSensor, useSensors, MouseSensor, TouchSensor } from "@dnd-kit/core";
import { CELL_SIZE } from "./ZoneGrid";

import { toast } from "sonner";
import ZoneTabBar from "./ZoneTabBar";
import TablePalette from "./TablePalette";
import ZoneGrid from "./ZoneGrid";
import TablePropertiesPanel from "./TablePropertiesPanel";
import ZoneDialog from "./ZoneDialog";
import { Button } from "@/components/ui/button";
import { TableShape } from "@/models/table.schema";

export interface DragInfo {
    type: "new" | "existing";
    shape: TableShape;
    colSpan: number;
    rowSpan: number;
    tableId?: string;
}

export default function FloorPlanEditor({
    initialZones,
    initialTablesByZone,
}: {
    initialZones: ZoneDTO[];
    initialTablesByZone: Record<string, TableDTO[]>;
}) {
    const [zones, setZones] = useState<ZoneDTO[]>(initialZones);
    const [activeZoneId, setActiveZoneId] = useState<string>(
        initialZones[0]?._id ?? ""
    );
    const [tablesByZone, setTablesByZone] =
        useState<Record<string, TableDTO[]>>(initialTablesByZone);
    const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
    const [dragInfo, setDragInfo] = useState<DragInfo | null>(null);
    const [zoneDialogOpen, setZoneDialogOpen] = useState(false);
    const [editingZone, setEditingZone] = useState<ZoneDTO | null>(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
    const [hoverCell, setHoverCell] = useState<{
        col: number;
        row: number;
        valid: boolean;
    } | null>(null);

    const router = useRouter();

    const [isDirty, setIsDirty] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const activeZone = zones.find((z) => z._id === activeZoneId);
    const activeTables = tablesByZone[activeZoneId] ?? [];
    const selectedTable =
        activeTables.find((t) => t._id === selectedTableId) ?? null;

    useEffect(() => {
        function onKeyDown(e: KeyboardEvent) {
            if (
                document.activeElement?.tagName === "INPUT" ||
                document.activeElement?.tagName === "TEXTAREA"
            )
                return;
            if (
                (e.key === "Delete" || e.key === "Backspace") &&
                selectedTableId
            ) {
                setDeleteConfirmId(selectedTableId);
            }
        }
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [selectedTableId]);

    const gridSensors = useSensors(
        useSensor(MouseSensor, {
            activationConstraint: { distance: 5 },
        }),
        useSensor(TouchSensor, {
            activationConstraint: { delay: 250, tolerance: 5 },
        })
    );

    // --- Zones ---
    async function handleCreateZone(data: Omit<ZoneDTO, "_id" | "order">) {
        const result = await createZone({
            ...data,
            isActive: false,
            order: zones.length,
        });
        if (result.success && result.zone) {
            setZones((prev) => [...prev, result.zone!]);
            setTablesByZone((prev) => ({ ...prev, [result.zone!._id]: [] }));
            setActiveZoneId(result.zone._id);
            toast.success("Zone créée. Configurez-la puis activez-la.");
            router.refresh();
        } else {
            toast.error(result.error);
        }
    }

    async function handleUpdateZone(
        id: string,
        data: Partial<Omit<ZoneDTO, "_id">>
    ) {
        if (data.gridCols !== undefined || data.gridRows !== undefined) {
            const zone = zones.find((z) => z._id === id);
            const newCols = data.gridCols ?? zone?.gridCols ?? Infinity;
            const newRows = data.gridRows ?? zone?.gridRows ?? Infinity;

            const outOfBounds = (tablesByZone[id] ?? []).filter(
                (t) =>
                    t.col + t.colSpan > newCols || t.row + t.rowSpan > newRows
            );

            if (outOfBounds.length > 0) {
                toast.error(
                    `${outOfBounds.length} table(s) dépasseraient les nouvelles limites. Déplacez-les d'abord.`
                );
                return;
            }
        }

        const result = await updateZone(id, data);
        if (result.success) {
            setZones((prev) =>
                prev.map((z) => (z._id === id ? { ...z, ...data } : z))
            );
            toast.success("Zone mise à jour.");
        } else {
            toast.error(result.error);
        }
        router.refresh();
    }

    async function handleDeleteZone(id: string) {
        const result = await deleteZone(id);
        if (result.success) {
            setZones((prev) => {
                const next = prev.filter((z) => z._id !== id);
                if (activeZoneId === id) setActiveZoneId(next[0]?._id ?? "");
                return next;
            });
            setTablesByZone((prev) => {
                const next = { ...prev };
                delete next[id];
                return next;
            });
            toast.success("Zone supprimée.");
        } else {
            toast.error(result.error);
        }
        router.refresh();
    }

    function handleTabsReorder(event: DragEndEvent) {
        const { active, over } = event;
        if (!over || active.id === over.id) return;
        setZones((prev) => {
            const oldIndex = prev.findIndex((z) => z._id === active.id);
            const newIndex = prev.findIndex((z) => z._id === over.id);
            const next = arrayMove(prev, oldIndex, newIndex);
            reorderZones(next.map((z) => z._id));
            return next;
        });
    }

    // --- Tables ---
    function handleCreateTable(
        col: number,
        row: number,
        shape: TableShape,
        colSpan: number,
        rowSpan: number
    ) {
        const existing = tablesByZone[activeZoneId] ?? [];
        const tempId = `temp_${Date.now()}_${Math.random()
            .toString(36)
            .slice(2)}`;
        const newTable: TableDTO = {
            _id: tempId,
            name: `T ${existing.length + 1}`,
            shape,
            minCapacity: 1,
            maxCapacity: colSpan * rowSpan * 2,
            col,
            row,
            colSpan,
            rowSpan,
            zoneId: activeZoneId,
            isActive: true,
        };
        setTablesByZone((prev) => ({
            ...prev,
            [activeZoneId]: [...(prev[activeZoneId] ?? []), newTable],
        }));
        setSelectedTableId(tempId);
        setIsDirty(true);
    }

    function handleMoveTable(tableId: string, col: number, row: number) {
        setTablesByZone((prev) => ({
            ...prev,
            [activeZoneId]: prev[activeZoneId].map((t) =>
                t._id === tableId ? { ...t, col, row } : t
            ),
        }));
        setIsDirty(true);
    }

    function handleUpdateTable(
        id: string,
        data: Partial<Omit<TableDTO, "_id">>
    ) {
        setTablesByZone((prev) => ({
            ...prev,
            [activeZoneId]: prev[activeZoneId].map((t) =>
                t._id === id ? { ...t, ...data } : t
            ),
        }));
        setIsDirty(true);
    }

    function handleDeleteTable(id: string) {
        setTablesByZone((prev) => ({
            ...prev,
            [activeZoneId]: prev[activeZoneId].filter((t) => t._id !== id),
        }));
        setSelectedTableId(null);
        setIsDirty(true);
    }

    function handleResizeTable(
        id: string,
        colSpan: number,
        rowSpan: number
    ): boolean {
        const table = activeTables.find((t) => t._id === id);
        if (!table || !activeZone) return false;

        if (
            table.col + colSpan > activeZone.gridCols ||
            table.row + rowSpan > activeZone.gridRows
        ) {
            toast.error("La nouvelle taille dépasse les limites de la zone.");
            return false;
        }

        const overlaps = activeTables
            .filter((t) => t._id !== id)
            .some(
                (t) =>
                    !(
                        table.col >= t.col + t.colSpan ||
                        table.col + colSpan <= t.col ||
                        table.row >= t.row + t.rowSpan ||
                        table.row + rowSpan <= t.row
                    )
            );

        if (overlaps) {
            toast.error("Cette taille empiète sur une table voisine.");
            return false;
        }

        handleUpdateTable(id, { colSpan, rowSpan });
        return true;
    }

    function handleDragMove(event: DragMoveEvent) {
        const { active, over, delta } = event;
        const activeData = active.data.current as DragInfo;

        let col: number | null = null;
        let row: number | null = null;

        if (activeData.type === "existing" && activeData.tableId) {
            const draggedTable = activeTables.find(
                (t) => t._id === activeData.tableId
            );
            if (!draggedTable) return;
            col = Math.round(draggedTable.col + delta.x / CELL_SIZE);
            row = Math.round(draggedTable.row + delta.y / CELL_SIZE);
        } else if (over) {
            const overId = String(over.id);
            if (overId.startsWith("cell-")) {
                const parts = overId.split("-");
                col = parseInt(parts[1]);
                row = parseInt(parts[2]);
            }
        }

        if (col === null || row === null) return;

        const outOfBounds =
            !activeZone ||
            col < 0 ||
            row < 0 ||
            col + activeData.colSpan > activeZone.gridCols ||
            row + activeData.rowSpan > activeZone.gridRows;

        const others =
            activeData.type === "existing"
                ? activeTables.filter((t) => t._id !== activeData.tableId)
                : activeTables;

        const overlaps =
            !outOfBounds &&
            others.some(
                (t) =>
                    !(
                        col! >= t.col + t.colSpan ||
                        col! + activeData.colSpan <= t.col ||
                        row! >= t.row + t.rowSpan ||
                        row! + activeData.rowSpan <= t.row
                    )
            );

        setHoverCell({ col, row, valid: !outOfBounds && !overlaps });
    }

    // --- Grid DnD ---
    function handleDragStart(event: DragStartEvent) {
        setDragInfo(event.active.data.current as DragInfo);
        setHoverCell(null);
    }

    function handleGridDragEnd(event: DragEndEvent) {
        setDragInfo(null);
        setHoverCell(null);
        const { active, over, delta } = event;
        if (!activeZone) return;

        const activeData = active.data.current as DragInfo;
        let col: number;
        let row: number;

        if (activeData.type === "existing" && activeData.tableId) {
            const draggedTable = activeTables.find(
                (t) => t._id === activeData.tableId
            );
            if (!draggedTable) return;
            col = Math.round(draggedTable.col + delta.x / CELL_SIZE);
            row = Math.round(draggedTable.row + delta.y / CELL_SIZE);
        } else {
            if (!over) return;
            const overId = String(over.id);
            if (!overId.startsWith("cell-")) return;
            const parts = overId.split("-");
            col = parseInt(parts[1]);
            row = parseInt(parts[2]);
        }

        if (
            col < 0 ||
            row < 0 ||
            col + activeData.colSpan > activeZone.gridCols ||
            row + activeData.rowSpan > activeZone.gridRows
        ) {
            toast.error("La table dépasse les limites de la zone.");
            return;
        }

        const others =
            activeData.type === "existing"
                ? activeTables.filter((t) => t._id !== activeData.tableId)
                : activeTables;

        const overlaps = others.some(
            (t) =>
                !(
                    col >= t.col + t.colSpan ||
                    col + activeData.colSpan <= t.col ||
                    row >= t.row + t.rowSpan ||
                    row + activeData.rowSpan <= t.row
                )
        );

        if (overlaps) {
            toast.error("Une table occupe déjà cet emplacement.");
            return;
        }

        // Remplacer le bloc final par :
        if (activeData.type === "new") {
            handleCreateTable(
                col,
                row,
                activeData.shape,
                activeData.colSpan,
                activeData.rowSpan
            );
        } else if (activeData.type === "existing" && activeData.tableId) {
            handleMoveTable(activeData.tableId, col, row);
        }
    }

    async function handleSave() {
        setIsSaving(true);
        let hasError = false;
        const updatedByZone: Record<string, TableDTO[]> = {};
        let totalAffected = 0;

        for (const zone of zones) {
            const tables = tablesByZone[zone._id] ?? [];
            const result = await saveZoneTables(zone._id, tables);
            if (result.success && result.tables) {
                updatedByZone[zone._id] = result.tables;
                totalAffected += result.affectedReservations ?? 0;
            } else {
                toast.error(`Zone "${zone.name}" : ${result.error}`);
                hasError = true;
                break;
            }
        }

        if (!hasError) {
            setTablesByZone((prev) => ({ ...prev, ...updatedByZone }));
            setIsDirty(false);

            if (totalAffected > 0) {
                toast.error(
                    `Plan sauvegardé — ${totalAffected} réservation(s) désassignée(s) suite à la suppression de tables. Rendez-vous sur le plan de salle pour les réassigner.`,
                    { duration: 8000 }
                );
            } else {
                toast.success("Plan de salle sauvegardé.");
            }
            router.refresh();
        }

        setIsSaving(false);
    }

    const tableCountByZone = Object.fromEntries(
        zones.map((z) => [z._id, (tablesByZone[z._id] ?? []).length])
    );

    return (
        <div className="flex flex-col gap-4 flex-1 min-h-0">
            <div className="flex items-center justify-between">
                <div /> {/* spacer */}
                <div className="flex items-center gap-3">
                    {isDirty && (
                        <p className="text-xs text-muted-foreground">
                            Modifications non sauvegardées
                        </p>
                    )}
                    <Button
                        onClick={handleSave}
                        disabled={!isDirty || isSaving}
                        size="sm"
                    >
                        {isSaving ? "Sauvegarde..." : "Sauvegarder"}
                    </Button>
                </div>
            </div>

            {/* Onglets de zones */}
            <DndContext
                id="zone-tabs-dnd"
                onDragEnd={handleTabsReorder}
                collisionDetection={closestCenter}
            >
                <SortableContext
                    items={zones.map((z) => z._id)}
                    strategy={horizontalListSortingStrategy}
                >
                    <ZoneTabBar
                        zones={zones}
                        activeZoneId={activeZoneId}
                        tableCountByZone={tableCountByZone}
                        onSelect={setActiveZoneId}
                        onAddZone={() => {
                            setEditingZone(null);
                            setZoneDialogOpen(true);
                        }}
                        onEditZone={(zone) => {
                            setEditingZone(zone);
                            setZoneDialogOpen(true);
                        }}
                    />
                </SortableContext>
            </DndContext>

            {/* Éditeur */}
            {activeZone ? (
                <>
                    {/* Bandeau zone désactivée */}
                    {!activeZone.isActive && (
                        <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300 text-sm">
                            <IconAlertTriangle size={16} className="shrink-0" />
                            <span>
                                Cette zone est désactivée — les clients ne
                                peuvent pas y réserver.
                                {activeZone.disabledReason && (
                                    <>
                                        {" "}
                                        Raison affichée :{" "}
                                        <em>"{activeZone.disabledReason}"</em>
                                    </>
                                )}
                            </span>
                        </div>
                    )}
                    <DndContext
                        id="grid-dnd"
                        sensors={gridSensors}
                        onDragStart={handleDragStart}
                        onDragMove={handleDragMove}
                        onDragEnd={handleGridDragEnd}
                        collisionDetection={pointerWithin}
                    >
                        <div className="flex gap-4 flex-1 min-h-0">
                            <TablePalette />
                            <div className="flex-1 overflow-auto">
                                <ZoneGrid
                                    zone={activeZone}
                                    tables={activeTables}
                                    selectedTableId={selectedTableId}
                                    dragInfo={dragInfo}
                                    hoverCell={hoverCell}
                                    isValidDrop={hoverCell?.valid ?? true}
                                    onSelectTable={setSelectedTableId}
                                />
                            </div>
                            {selectedTable && (
                                <TablePropertiesPanel
                                    table={selectedTable}
                                    onUpdate={(data) =>
                                        handleUpdateTable(
                                            selectedTable._id,
                                            data
                                        )
                                    }
                                    onResize={(colSpan, rowSpan) =>
                                        handleResizeTable(
                                            selectedTable._id,
                                            colSpan,
                                            rowSpan
                                        )
                                    }
                                    onDelete={() =>
                                        setDeleteConfirmId(selectedTable._id)
                                    }
                                    onClose={() => setSelectedTableId(null)}
                                />
                            )}
                        </div>
                        <DragOverlay dropAnimation={null}>
                            {dragInfo &&
                                (() => {
                                    const table =
                                        dragInfo.type === "existing" &&
                                        dragInfo.tableId
                                            ? activeTables.find(
                                                  (t) =>
                                                      t._id === dragInfo.tableId
                                              )
                                            : null;
                                    return (
                                        <div
                                            className={`border-2 border-primary opacity-90 flex flex-col items-center justify-center text-xs font-medium bg-card ${
                                                dragInfo.shape === "round"
                                                    ? "rounded-full"
                                                    : "rounded-md"
                                            }`}
                                            style={{
                                                width:
                                                    dragInfo.colSpan *
                                                    CELL_SIZE,
                                                height:
                                                    dragInfo.rowSpan *
                                                    CELL_SIZE,
                                            }}
                                        >
                                            {table && (
                                                <>
                                                    <span className="truncate px-1">
                                                        {table.name}
                                                    </span>
                                                    <span className="opacity-60 text-[10px]">
                                                        {table.maxCapacity}p
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    );
                                })()}
                        </DragOverlay>
                    </DndContext>
                </>
            ) : (
                <div className="flex items-center justify-center flex-1 text-muted-foreground text-sm">
                    Aucune zone — ajoutez-en une pour commencer.
                </div>
            )}

            <ZoneDialog
                open={zoneDialogOpen}
                zone={editingZone}
                onClose={() => setZoneDialogOpen(false)}
                onCreate={handleCreateZone}
                onUpdate={(data) =>
                    editingZone && handleUpdateZone(editingZone._id, data)
                }
                onDelete={
                    editingZone
                        ? () => handleDeleteZone(editingZone._id)
                        : undefined
                }
            />

            <AlertDialog
                open={!!deleteConfirmId}
                onOpenChange={(o) => !o && setDeleteConfirmId(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Supprimer la table ?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {(() => {
                                const t = activeTables.find(
                                    (t) => t._id === deleteConfirmId
                                );
                                return t
                                    ? `"${t.name}" sera supprimée définitivement.`
                                    : "Cette action est irréversible.";
                            })()}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                            className="!bg-destructive !text-destructive-foreground hover:!bg-destructive/90"
                            onClick={() => {
                                if (deleteConfirmId)
                                    handleDeleteTable(deleteConfirmId);
                                setDeleteConfirmId(null);
                            }}
                        >
                            Supprimer
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
