import { Badge } from "@/components/ui/badge";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { getIconAllergene } from "@/lib/utils";
import { AllergeneList } from "@/models/allergene.schema";
import { menuItem } from "@/models/menu.schema";

import {
    Bean,
    CircleDot,
    Drumstick,
    Egg,
    Fish,
    GlassWater,
    Leaf,
    Nut,
    Shell,
    Wheat,
} from "lucide-react";
import React from "react";

export default function AllergenesBadges({
    item,
    allergenesList,
}: {
    item: menuItem;
    allergenesList: AllergeneList[];
}) {
    // On crée une map d'objets : { "id_xyz": { label: "Lupin", category: "divers" } }
    const allergenDataMap = React.useMemo(() => {
        const map: Record<
            string,
            { label: string; category: string; id: string }
        > = {};
        allergenesList.forEach((group) => {
            group.items.forEach((allergene) => {
                // On indexe par label ET par id pour être sûr
                map[allergene.label] = {
                    label: allergene.label,
                    category: group.category,
                    id: allergene.id,
                };
                map[allergene.id] = {
                    label: allergene.label,
                    category: group.category,
                    id: allergene.id,
                };
            });
        });
        return map;
    }, [allergenesList]);

    if (!item.allergenes || item.allergenes.length === 0) return null;

    return (
        <div className="flex flex-wrap gap-1 items-center">
            {/* J'ai retiré ce passage, à la base je montrais les 3 premiers allergènes, puis montrais un "+..." pour montrer les Autres
            J'ai décidé de tout inclure dans le + */}

            {/* {item.allergenes.slice(0, 3).map((id) => {
                const info = allergenDataMap[id];
                console.log(info);
                if (!info) return null;

                const Icon = getIcon(id, info.category);

                return (
                    <Badge
                        key={id}
                        variant="outline"
                        className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium border-indigo-100 bg-indigo-100 text-indigo-700"
                    >
                        <Icon size={12} className="text-indigo-700" />
                        {info.label}
                    </Badge>
                );
            })} */}

            {/* Tooltip pour le surplus */}
            {item.allergenes.length > 0 && (
                <Tooltip delayDuration={100}>
                    <TooltipTrigger>
                        <Badge
                            variant="secondary"
                            className="px-1.5 py-0.5 flex items-center text-[10px] font-bold bg-indigo-100 text-indigo-700 hover:bg-indigo-200 border-indigo-100 transition-colors cursor-default"
                        >
                            +{item.allergenes.length}
                        </Badge>
                    </TooltipTrigger>
                    <TooltipContent
                        side="top"
                        className="p-3 border-slate-200 bg-white shadow-xl"
                    >
                        <div className="flex flex-col gap-1.5">
                            <p className="text-[11px] font-bold text-slate-900 border-b border-slate-100 pb-1">
                                Allergènes
                            </p>
                            <div className="flex flex-wrap gap-1 max-w-[220px]">
                                {item.allergenes.map((allergene) => {
                                    const Icon = getIconAllergene(
                                        allergene._id,
                                        allergene.category
                                    );

                                    return (
                                        <span
                                            key={allergene._id}
                                            className="flex items-center gap-1 text-[10px] text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100"
                                        >
                                            <Icon
                                                size={10}
                                                className="text-indigo-500"
                                            />
                                            {allergene.label}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    </TooltipContent>
                </Tooltip>
            )}
        </div>
    );
}
