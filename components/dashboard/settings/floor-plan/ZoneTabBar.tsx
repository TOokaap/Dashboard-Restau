"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ZoneDTO } from "@/app/actions/zone";
import { Button } from "@/components/ui/button";
import { IconPlus, IconSettings, IconGripVertical } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

function SortableZoneTab({
    zone,
    isActive,
    tableCount,
    onSelect,
    onEdit,
}: {
    zone: ZoneDTO;
    isActive: boolean;
    tableCount: number;
    onSelect: () => void;
    onEdit: () => void;
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: zone._id });

    return (
        <div
            ref={setNodeRef}
            style={{
                transform: CSS.Transform.toString(transform),
                transition,
                opacity: isDragging ? 0.5 : 1,
            }}
            onClick={onSelect}
            className={cn(
                "flex items-center gap-1 px-3 py-1.5 rounded-md border text-sm font-medium cursor-pointer select-none",
                isActive
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background hover:bg-muted border-border text-muted-foreground"
            )}
        >
            <span
                {...attributes}
                {...listeners}
                className="cursor-grab opacity-50 hover:opacity-100"
                onClick={(e) => e.stopPropagation()}
            >
                <IconGripVertical size={14} />
            </span>
            <span>
                {zone.name}
                {tableCount > 0 && (
                    <span className="ml-1 opacity-60">({tableCount})</span>
                )}
            </span>

            {!zone.isActive && (
                <span className="w-2 h-2 rounded-full bg-orange-400 shrink-0" />
            )}
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    onEdit();
                }}
                className="ml-1 opacity-50 hover:opacity-100"
            >
                <IconSettings size={13} />
            </button>
        </div>
    );
}

export default function ZoneTabBar({
    zones,
    activeZoneId,
    tableCountByZone,
    onSelect,
    onAddZone,
    onEditZone,
}: {
    zones: ZoneDTO[];
    activeZoneId: string;
    tableCountByZone: Record<string, number>;
    onSelect: (id: string) => void;
    onAddZone: () => void;
    onEditZone: (zone: ZoneDTO) => void;
}) {
    return (
        <div className="flex items-center gap-2 flex-wrap">
            {zones.map((zone) => (
                <SortableZoneTab
                    key={zone._id}
                    zone={zone}
                    isActive={zone._id === activeZoneId}
                    tableCount={tableCountByZone[zone._id] ?? 0}
                    onSelect={() => onSelect(zone._id)}
                    onEdit={() => onEditZone(zone)}
                />
            ))}
            <Button
                variant="outline"
                size="sm"
                onClick={onAddZone}
                className="gap-1"
            >
                <IconPlus size={14} />
                Ajouter une zone
            </Button>
        </div>
    );
}
