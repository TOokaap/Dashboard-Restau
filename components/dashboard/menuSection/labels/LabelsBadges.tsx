import { Badge } from "@/components/ui/badge";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { getIconLabel } from "@/lib/utils";
import { LabelList } from "@/models/label.schema";
import { menuItem } from "@/models/menu.schema";
import React from "react";

export default function LabelsBadges({
    item,
    labelsList,
}: {
    item: menuItem;
    labelsList: LabelList[];
}) {
    // On crée une map d'objets : { "id_xyz": { label: "Lupin", category: "divers" } }
    const labelDataMap = React.useMemo(() => {
        const map: Record<
            string,
            { label: string; category: string; id: string }
        > = {};
        labelsList.forEach((group) => {
            group.items.forEach((label) => {
                // On indexe par label ET par id pour être sûr
                map[label.label] = {
                    label: label.label,
                    category: group.category,
                    id: label._id,
                };
                map[label._id] = {
                    label: label.label,
                    category: group.category,
                    id: label._id,
                };
            });
        });
        return map;
    }, [labelsList]);

    if (!item.labels || item.labels.length === 0) return null;

    return (
        <div className="flex flex-wrap gap-1 items-center">
            {/* J'ai retiré ce passage, à la base je montrais les 3 premiers allergènes, puis montrais un "+..." pour montrer les Autres
            J'ai décidé de tout inclure dans le + */}

            {item.labels.slice(0, 3).map((label) => {
                // const info = labelDataMap[id];
                // console.log(info);
                // if (!info) return null;

                const Icon = getIconLabel(label._id, label.category);

                return (
                    <Badge
                        key={label._id}
                        variant="outline"
                        className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium border-indigo-100 bg-indigo-100 text-indigo-700"
                    >
                        <Icon size={12} className="text-indigo-700" />
                        {label.label}
                    </Badge>
                );
            })}

            {/* Tooltip pour le surplus */}
            {item.labels.length > 3 && (
                <Tooltip delayDuration={100}>
                    <TooltipTrigger>
                        <Badge
                            variant="secondary"
                            className="px-1.5 py-0.5 flex items-center text-[10px] font-bold bg-indigo-100 text-indigo-700 hover:bg-indigo-200 border-indigo-100 transition-colors cursor-default"
                        >
                            +{item.labels.length - 3}
                        </Badge>
                    </TooltipTrigger>
                    <TooltipContent
                        side="top"
                        className="p-3 border-slate-200 bg-white shadow-xl"
                    >
                        <div className="flex flex-col gap-1.5">
                            <p className="text-[11px] font-bold text-slate-900 border-b border-slate-100 pb-1">
                                Labels
                            </p>
                            <div className="flex flex-wrap gap-1 max-w-[220px]">
                                {item.labels.map((label, index) => {
                                    const Icon = getIconLabel(
                                        label._id,
                                        label.category
                                    );

                                    if (index < 3) return;

                                    return (
                                        <span
                                            key={label._id}
                                            className="flex items-center gap-1 text-[10px] text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100"
                                        >
                                            <Icon
                                                size={10}
                                                className="text-indigo-500"
                                            />
                                            {label.label}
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
