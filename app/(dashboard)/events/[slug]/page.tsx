import { getEventBySlug } from "@/actions/events";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    IconCalendar,
    IconClock,
    IconMapPin,
    IconChevronLeft,
    IconEdit,
    IconExternalLink,
    IconChecklist,
    IconUser,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getEventStatus } from "@/lib/utils";
import { StatusToggle } from "@/components/dashboard/events/detail/StatusToggle";
import { UpdateEventButton } from "@/components/dashboard/events/btn/UpdateEventButton";
import { DeleteDetailEventButton } from "@/components/dashboard/events/btn/DeleteDetailEventButton";
import ToggleIsFull from "@/components/dashboard/events/btn/ToggleIsFull";

export default async function EventDetailPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ fromStatus?: string }>;
}) {
    const data = await params;
    const slug = data.slug;

    const event = await getEventBySlug(slug);

    if (!event) notFound();

    //On veut faire persister l'état du filtre lors de la redirection en cliquant sur la flèche retour
    const { fromStatus } = await searchParams;
    const backUrl =
        fromStatus && fromStatus !== "all"
            ? `/events?status=${fromStatus}`
            : "/events";

    const CATEGORY_LABELS: Record<string, string> = {
        workshop: "Atelier",
        music: "Musique",
        tasting: "Dégustation",
        community: "Communauté",
    };

    return (
        <div className="overflow-auto">
            <div className="p-6 space-y-6">
                {/* Header / Breadcrumb */}
                <div className="flex items-center justify-between">
                    <Button variant="ghost" asChild className="gap-2">
                        <Link href={backUrl}>
                            <IconChevronLeft size={18} /> Retour aux évènements
                        </Link>
                    </Button>
                    <div className="flex gap-3">
                        <StatusToggle
                            event={event}
                            initialStatus={event.status}
                        />
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" asChild className="gap-2">
                            <Link
                                href={`/events/${event.slug}`}
                                target="_blank"
                            >
                                <IconExternalLink size={18} /> Voir sur le site
                            </Link>
                        </Button>
                        <UpdateEventButton item={event} />
                        <DeleteDetailEventButton id={event._id} />
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* COLONNE GAUCHE : Contenu principal */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="relative aspect-video rounded-3xl overflow-hidden border shadow-sm">
                            <Image
                                src={event.urlImage}
                                alt={event.title}
                                fill
                                className="object-cover"
                            />
                        </div>

                        <Card className="border-none shadow-none bg-transparent">
                            <CardHeader className="px-0">
                                <div className="flex items-center gap-2 mb-2">
                                    <Badge
                                        variant="outline"
                                        className="uppercase tracking-widest text-[10px]"
                                    >
                                        {CATEGORY_LABELS[event.category]}
                                    </Badge>
                                    <Badge
                                        className={
                                            getEventStatus[event.status]
                                                .className
                                        }
                                    >
                                        {getEventStatus[event.status].label}
                                    </Badge>
                                </div>
                                <CardTitle className="text-4xl font-bold leading-tight">
                                    {event.title}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="px-0 space-y-8">
                                <div>
                                    <h3 className="text-lg font-semibold mb-3">
                                        Description courte
                                    </h3>
                                    <p className="text-muted-foreground leading-relaxed italic border-l-4 border-primary/20 pl-4">
                                        {event.shortDescription ||
                                            "Aucune description courte renseignée."}
                                    </p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-3">
                                        Détails de l'évènement
                                    </h3>
                                    <div className="prose max-w-none">
                                        {/* On utilise white-space: pre-wrap pour garder les sauts de ligne du textarea */}
                                        <p className="whitespace-pre-wrap text-foreground">
                                            {event.description}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* COLONNE DROITE : Infos clés & Stats */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                                    Informations logistiques
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-3 text-sm">
                                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                        <IconCalendar size={20} />
                                    </div>
                                    <div>
                                        <p className="font-medium">Date</p>
                                        <p className="text-muted-foreground">
                                            {new Date(
                                                event.date
                                            ).toLocaleDateString("fr-FR", {
                                                weekday: "long",
                                                day: "numeric",
                                                month: "long",
                                                year: "numeric",
                                            })}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 text-sm">
                                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                        <IconClock size={20} />
                                    </div>
                                    <div>
                                        <p className="font-medium">Horaire</p>
                                        <p className="text-muted-foreground">
                                            {event.startTime}
                                            {event.endTime &&
                                                ` - ${event.endTime}`}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 text-sm">
                                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                        <IconMapPin size={20} />
                                    </div>
                                    <div>
                                        <p className="font-medium">Lieu</p>
                                        <p className="text-muted-foreground">
                                            {event.location ||
                                                "Fresh Coffee, Béthune"}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                        <IconUser size={20} />
                                    </div>
                                    <div>
                                        <p className="font-medium">Capacité</p>
                                        <p className="text-muted-foreground">
                                            {event.capacity
                                                ? `${event.capacity} personnes`
                                                : `Ouvert au public`}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                        <IconChecklist size={20} />
                                    </div>
                                    <ToggleIsFull event={event} />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-coffee-50 border-coffee-100">
                            <CardContent className="p-6">
                                <div className="flex justify-between items-end">
                                    <div>
                                        <p className="text-sm text-coffee-600 font-medium mb-1">
                                            Tarif
                                        </p>
                                        <h4 className="text-3xl font-bold text-coffee-900">
                                            {event.price === 0
                                                ? "Gratuit"
                                                : `${event.price}€`}
                                        </h4>
                                    </div>
                                    {event.capacity && (
                                        <div className="text-right">
                                            <p className="text-xs text-coffee-600 mb-1">
                                                Capacité max.
                                            </p>
                                            <p className="font-semibold text-coffee-900">
                                                {event.capacity} places
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
