import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconDotsVertical, IconEdit, IconTrash } from "@tabler/icons-react";

import { DeleteButton } from "./DeleteButton";
import { UpdateButtonMenu } from "./UpdateButton";

import { AllergenesSubmenu } from "./allergenes/AllergenesSubmenu";
import { LabelsSubmenu } from "./labels/LabelsSubmenu";
import { menuItem } from "@/models/menu.schema";
import { AllergeneList } from "@/models/allergene.schema";
import { LabelList } from "@/models/label.schema";
import { CategoryItem } from "@/models/category.schema";

export default function MenuActions({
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
    return (
        <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex data-[state=open]:bg-muted text-muted-foreground size-8 hover:bg-muted rounded-sm flex justify-center items-center">
                <IconDotsVertical size={16} />
                <span className="sr-only">Ouvrir le menu</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-38">
                <LabelsSubmenu item={item} labelsList={labelsList} />
                <AllergenesSubmenu
                    item={item}
                    allergenesList={allergenesList}
                />

                <DropdownMenuSeparator />

                <UpdateButtonMenu item={item} categories={categories} />

                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">
                    <DeleteButton id={item._id} title={item.title} />
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
