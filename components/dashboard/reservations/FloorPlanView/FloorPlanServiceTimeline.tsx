"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

function timeToMinutes(time: string): number {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
}

export function ServiceTimeline({
    serviceRanges,
    slotsForDate,
    selectedTime,
    onSelectTime,
}: {
    serviceRanges: { from: string; to: string }[];
    slotsForDate: [string, number][];
    selectedTime: string | null;
    onSelectTime: (time: string) => void;
}) {
    const [hoveredTime, setHoveredTime] = useState<string | null>(null);

    if (slotsForDate.length === 0) return null;

    const maxCovers = Math.max(...slotsForDate.map(([, g]) => g), 1);

    const groups: { label: string; slots: [string, number][] }[] = [];
    for (const range of serviceRanges) {
        const slots = slotsForDate.filter(([time]) => {
            const t = timeToMinutes(time);
            return (
                t >= timeToMinutes(range.from) && t < timeToMinutes(range.to)
            );
        });
        if (slots.length > 0)
            groups.push({ label: `${range.from}–${range.to}`, slots });
    }
    const ungrouped = slotsForDate.filter(
        ([time]) => !groups.some(({ slots }) => slots.some(([t]) => t === time))
    );
    if (ungrouped.length > 0) groups.push({ label: "", slots: ungrouped });
    if (groups.length === 0) return null;

    const activeSlot = hoveredTime ?? selectedTime;
    const activeSlotData = activeSlot
        ? slotsForDate.find(([t]) => t === activeSlot)
        : null;

    return (
        <div className="flex flex-col gap-1">
            <Label>Occupation</Label>
            <div className="flex items-end gap-6 flex-wrap">
                {groups.map(({ label, slots }, gi) => (
                    <div key={gi} className="flex flex-col gap-0.5">
                        {label && (
                            <span className="text-[11px] text-muted-foreground font-medium">
                                {label}
                            </span>
                        )}
                        <div className="flex items-end gap-1 h-16">
                            {slots.map(([time, covers]) => {
                                const ratio = covers / maxCovers;
                                const isSelected = time === selectedTime;
                                const isHovered = time === hoveredTime;
                                return (
                                    <button
                                        key={time}
                                        type="button"
                                        title={`${time} · ${covers} couvert${
                                            covers > 1 ? "s" : ""
                                        }`}
                                        onClick={() => onSelectTime(time)}
                                        onMouseEnter={() =>
                                            setHoveredTime(time)
                                        }
                                        onMouseLeave={() =>
                                            setHoveredTime(null)
                                        }
                                        className="flex items-end w-8 shrink-0 h-full"
                                    >
                                        <div
                                            className={cn(
                                                "w-full rounded transition-all",
                                                isSelected
                                                    ? "bg-primary opacity-100"
                                                    : ratio < 0.4
                                                    ? cn(
                                                          "bg-green-400 dark:bg-green-500",
                                                          isHovered
                                                              ? "opacity-100"
                                                              : "opacity-70"
                                                      )
                                                    : ratio < 0.75
                                                    ? cn(
                                                          "bg-amber-400 dark:bg-amber-500",
                                                          isHovered
                                                              ? "opacity-100"
                                                              : "opacity-70"
                                                      )
                                                    : cn(
                                                          "bg-red-400 dark:bg-red-500",
                                                          isHovered
                                                              ? "opacity-100"
                                                              : "opacity-70"
                                                      )
                                            )}
                                            style={{
                                                height: `${Math.max(
                                                    ratio * 56,
                                                    4
                                                )}px`,
                                            }}
                                        />
                                    </button>
                                );
                            })}
                        </div>
                        <div className="flex gap-1">
                            {slots.map(([time]) => {
                                const isHour = time.endsWith(":00");
                                const isSelected = time === selectedTime;
                                return (
                                    <div
                                        key={time}
                                        className="w-8 flex justify-center"
                                    >
                                        {(isHour || isSelected) && (
                                            <span
                                                className={cn(
                                                    "text-[10px] truncate",
                                                    isSelected
                                                        ? "text-primary font-bold"
                                                        : "text-muted-foreground"
                                                )}
                                            >
                                                {time.slice(0, 5)}
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}

                {activeSlotData && (
                    <p
                        className={cn(
                            "self-center text-sm mb-5",
                            hoveredTime
                                ? "text-muted-foreground"
                                : "text-primary font-medium"
                        )}
                    >
                        {activeSlotData[0]} · {activeSlotData[1]} couvert
                        {activeSlotData[1] > 1 ? "s" : ""}
                    </p>
                )}
            </div>
        </div>
    );
}
