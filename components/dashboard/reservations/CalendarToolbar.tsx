import { ToolbarProps, Navigate } from "react-big-calendar";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { IReservationAdmin } from "@/actions/reservation";

export type CalendarEvent = {
    id: string;
    title: string;
    start: Date;
    end: Date;
    resource: IReservationAdmin;
};

interface CalendarToolbarProps extends ToolbarProps<CalendarEvent> {}

export function CalendarToolbar({
    label,
    onNavigate,
    onView,
    view,
}: CalendarToolbarProps) {
    return (
        <div className="flex items-center justify-between gap-2 p-3 mb-2 rounded-lg border border-transparent">
            {/* Navigation */}
            <div className="flex items-center gap-2">
                <Button
                    variant="outline"
                    size="icon"
                    onClick={() => onNavigate(Navigate.PREVIOUS)}
                >
                    <ChevronLeft className="size-4" />
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onNavigate(Navigate.TODAY)}
                >
                    Aujourd'hui
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    onClick={() => onNavigate(Navigate.NEXT)}
                >
                    <ChevronRight className="size-4" />
                </Button>
                <span className="font-semibold text-sm ml-2 capitalize">
                    {label}
                </span>
            </div>

            {/* Vue */}
            <div className="flex items-center gap-2">
                <div className="flex gap-1">
                    {(["month", "week", "day", "agenda"] as const).map((v) => (
                        <Button
                            key={v}
                            variant={view === v ? "default" : "outline"}
                            size="sm"
                            onClick={() => onView(v)}
                        >
                            {
                                {
                                    month: "Mois",
                                    week: "Semaine",
                                    day: "Jour",
                                    agenda: "Agenda",
                                }[v]
                            }
                        </Button>
                    ))}
                </div>
            </div>
        </div>
    );
}
