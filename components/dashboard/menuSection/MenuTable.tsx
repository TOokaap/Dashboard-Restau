"use client";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { PublishItemButton } from "./publishItemButton";
import { StatusSelect } from "./status/StatusSelect";
import AllergenesBadges from "./allergenes/AllergenesBadges";
import LabelsBadges from "./labels/LabelsBadges";
import MenuActions from "./MenuActions";
import { useSearchParams } from "next/navigation";
import { FeaturedButton } from "./FeaturedButton";
import { Button } from "@/components/ui/button";
import {
    arrayMove,
    SortableContext,
    useSortable,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { IconGripVertical } from "@tabler/icons-react";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useId, useMemo, useState } from "react";
import {
    closestCenter,
    DndContext,
    DragEndEvent,
    KeyboardSensor,
    MouseSensor,
    TouchSensor,
    UniqueIdentifier,
    useSensor,
    useSensors,
} from "@dnd-kit/core";
import { updateMenuOrder } from "@/actions/menu";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { menuItem } from "@/models/menu.schema";
import { AllergeneList } from "@/models/allergene.schema";
import { LabelList } from "@/models/label.schema";
import { CategoryItem } from "@/models/category.schema";

type menuTableProps = {
    allItems: menuItem[];
    allergenesList: AllergeneList[];
    labelsList: LabelList[];
    categories: CategoryItem[];
};

function DragHandle({ id }: { id: string }) {
    const { attributes, listeners } = useSortable({ id });
    return (
        <Button
            {...attributes}
            {...listeners}
            variant="ghost"
            size="icon"
            className="text-muted-foreground size-7 hover:bg-transparent cursor-grab"
        >
            <IconGripVertical className="size-3" />
        </Button>
    );
}

function DraggableRow({
    item,
    allergenesList,
    labelsList,
    categories,
}: {
    item: menuItem;
    allergenesList: AllergeneList[];
    labelsList: LabelList[];
    categories: CategoryItem[];
}) {
    const { transform, transition, setNodeRef, isDragging } = useSortable({
        id: item._id,
    });

    return (
        <TableRow
            ref={setNodeRef}
            data-dragging={isDragging}
            className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80 group has-data-[state=open]:bg-muted/50"
            style={{
                transform: CSS.Transform.toString(transform),
                transition,
            }}
        >
            <TableCell>
                <DragHandle id={item._id} />
            </TableCell>

            <TableCell className="font-medium">{item.title}</TableCell>
            <TableCell>
                <PublishItemButton item={item} />
            </TableCell>
            <TableCell className="capitalize">{item.category?.name}</TableCell>
            <TableCell>{item.price.toFixed(2)}€</TableCell>
            <TableCell>
                <StatusSelect item={item} />
            </TableCell>
            <TableCell>
                <AllergenesBadges item={item} allergenesList={allergenesList} />
            </TableCell>
            <TableCell>
                <LabelsBadges item={item} labelsList={labelsList} />
            </TableCell>
            <TableCell className="text-right">
                <FeaturedButton item={item} />
                <MenuActions
                    item={item}
                    allergenesList={allergenesList}
                    labelsList={labelsList}
                    categories={categories}
                />
            </TableCell>
        </TableRow>
    );
}

export default function MenuTable({
    allItems,
    allergenesList,
    labelsList,
    categories,
}: menuTableProps) {
    const searchParams = useSearchParams();
    const sortableId = useId();

    const menu = searchParams.get("menu") || "all";
    const sub = searchParams.get("sub") || "all";
    const searchText = searchParams.get("searchText") || "";

    const filtered = useMemo(
        () =>
            allItems.filter((item) => {
                const matchCategory = (() => {
                    if (sub !== "all") {
                        return item.category?.slug === sub;
                    }
                    if (menu !== "all") {
                        // Item directement dans la catégorie parente
                        if (item.category?.slug === menu) return true;
                        // Item dans une sous-catégorie de ce parent
                        const parentCat = categories.find(
                            (c) => c.slug === menu
                        );
                        return (
                            item.category?.parent?.toString() ===
                            parentCat?._id?.toString()
                        );
                    }
                    return true;
                })();

                const matchSearch =
                    !searchText ||
                    item.title.toLowerCase().includes(searchText.toLowerCase());

                return matchCategory && matchSearch;
            }),
        [allItems, menu, sub, searchText, categories]
    );

    const [items, setItems] = useState(filtered);
    useEffect(() => {
        setItems(filtered);
    }, [filtered]);

    const itemIds = useMemo<UniqueIdentifier[]>(
        () => items.map((item) => item._id),
        [items]
    );

    const sensors = useSensors(
        useSensor(MouseSensor),
        useSensor(TouchSensor),
        useSensor(KeyboardSensor)
    );

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = itemIds.indexOf(active.id);
        const newIndex = itemIds.indexOf(over.id);
        const reordered = arrayMove(items, oldIndex, newIndex);

        setItems(reordered); // optimistic
        await updateMenuOrder(reordered.map((i) => i._id));
    };

    return (
        <DndContext
            id={sortableId}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            sensors={sensors}
            onDragEnd={handleDragEnd}
        >
            <Table allowSticky>
                <TableHeader className="sticky bg-card top-0 z-10 flex-none">
                    <TableRow>
                        <TableHead className="w-8" />
                        <TableHead>Nom</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Catégorie</TableHead>
                        <TableHead>Prix</TableHead>
                        <TableHead>Disponibilité</TableHead>
                        <TableHead>Allergènes</TableHead>
                        <TableHead>Labels</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <SortableContext
                        items={itemIds}
                        strategy={verticalListSortingStrategy}
                    >
                        {items.map((item) => (
                            <DraggableRow
                                key={item._id}
                                item={item}
                                allergenesList={allergenesList}
                                labelsList={labelsList}
                                categories={categories}
                            />
                        ))}
                    </SortableContext>
                </TableBody>
            </Table>
        </DndContext>
    );
}
