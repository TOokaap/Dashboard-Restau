import { Badge } from "@/components/ui/badge";

import Image from "next/image";

import Link from "next/link";
import {
    getEventStatus,
    getStatus,
    getStatusEvent,
    getVariant,
} from "@/lib/utils";

import { IconCalendar, IconClock, IconTicket } from "@tabler/icons-react";

import { getEvents } from "@/actions/events";
import { IEvent } from "@/models/events.schema";
import AddEvent from "@/components/dashboard/events/AddEvent";
import EventsFilters from "@/components/dashboard/events/EventsFilter";
import { CATEGORY_LABELS } from "@/lib/constants/events";
import ToggleIsFull from "@/components/dashboard/events/btn/ToggleIsFull";
import EventActions from "@/components/dashboard/events/EventsActions";

export default async function EventsPage({
    searchParams,
}: {
    searchParams: Promise<{
        status?: "all" | "draft" | "published" | "cancelled" | "completed";
    }>;
}) {
    const resolvedParams = await searchParams;
    const status = resolvedParams.status || "all";
    const events = await getEvents("all");

    if ("success" in events && !events.success) {
        return <div>Pas d'articles</div>;
    }

    //Filtrer les events
    const filteredEvents = events.filter((event: IEvent) => {
        const matchesStatus = status === "all" || event.status === status;
        return matchesStatus;
    });

    return (
        /* Padding réduit sur mobile (p-4 au lieu de p-6) */
        <div className="space-y-6 p-4 md:p-6 overflow-auto">
            {/* Header : Stack vertical sur mobile, horizontal sur tablette+ */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                        Évènements
                    </h1>
                    <p className="text-sm md:text-base text-muted-foreground">
                        Gérez les évènements que votre établissement propose.
                    </p>
                </div>
                {/* Le bouton s'aligne à gauche sur mobile, à droite sur desktop */}
                <div className="w-fit">
                    <AddEvent />
                </div>
            </div>

            {/* filtres : Le ToggleGroup de shadcn gère généralement bien l'overflow ou le wrap */}
            <div className="overflow-x-auto pb-2">
                <EventsFilters />
            </div>

            {/* LISTE DES ARTICLES : 1 colonne mobile, 2 tablettes, 3 desktop */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {filteredEvents.map((event: any) => (
                    <div
                        key={event._id}
                        className="group relative rounded-2xl border shadow-sm overflow-hidden hover:shadow-md transition-all flex flex-col md:flex-row h-full"
                    >
                        {/* PARTIE GAUCHE : Image (cliquable) */}
                        <Link
                            href={`/events/${event.slug}?fromStatus=${status}`}
                            className="relative w-full md:w-2/5 aspect-video md:aspect-auto min-h-[250px] overflow-hidden"
                        >
                            <Image
                                src={event.urlImage}
                                alt={event.title}
                                fill
                                className="object-cover"
                            />
                            <div className="absolute top-3 left-3">
                                <Badge
                                    className={
                                        getEventStatus[event.status].className
                                    }
                                >
                                    {getEventStatus[event.status].label}
                                </Badge>
                            </div>
                        </Link>

                        {/* PARTIE DROITE : Détails */}
                        <div className="flex-1 p-5 flex flex-col">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-primary uppercase tracking-widest">
                                    {CATEGORY_LABELS[event.category]}
                                </span>

                                <div className="z-10 flex items-center gap-4">
                                    <ToggleIsFull event={event} />
                                    <EventActions item={event} />
                                </div>
                            </div>

                            {/* Zone de texte cliquable */}
                            <Link
                                href={`/events/${event.slug}?fromStatus=${status}`}
                                className="flex-1 group/link"
                            >
                                <h3 className="font-bold text-lg leading-tight line-clamp-2 mb-3 group-hover/link:text-primary transition-colors">
                                    {event.title}
                                </h3>

                                <div className="space-y-2 text-sm text-muted-foreground mb-4">
                                    <div className="flex items-center gap-2">
                                        <IconCalendar
                                            size={16}
                                            className="text-primary"
                                        />
                                        {new Date(
                                            event.date
                                        ).toLocaleDateString("fr-FR", {
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric",
                                        })}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <IconClock size={16} />
                                        {event.startTime}
                                        {event.endTime && `- ${event.endTime}`}
                                    </div>
                                </div>

                                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 border-l-2 border-primary/20 pl-4 mb-4">
                                    {event.description}
                                </p>
                            </Link>

                            {/* Footer (Prix) - Non cliquable ou cliquable séparément */}
                            <div className="mt-auto pt-4 border-t flex items-center justify-between">
                                <span className="font-bold text-coffee-800 text-lg">
                                    {event.price === 0
                                        ? "Gratuit"
                                        : `${event.price}€`}
                                </span>
                                {event.capacity && (
                                    <span className="text-xs text-muted-foreground italic">
                                        {event.capacity} places max
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
