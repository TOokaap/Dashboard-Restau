import { deleteNews, getNewsBySlug } from "@/actions/news"; // Tu devras créer cette action
import { DeleteNewsDetailButton } from "@/components/dashboard/news/btn/DeleteNewsDetailButton";
import { EditNewsButton } from "@/components/dashboard/news/btn/EditNewsButton";
import { StatusToggle } from "@/components/dashboard/news/detail/StatusToggle";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getStatus, getVariant } from "@/lib/utils";
import { IconCircleCheck, IconFileText } from "@tabler/icons-react";
import {
    CalendarDays,
    Clock,
    Eye,
    FileText,
    ArrowLeft,
    Pencil,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { toast } from "sonner";

export default async function NewsDetailSection({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ fromStatus?: string }>;
}) {
    const data = await params;
    const slug = data.slug;
    const news = await getNewsBySlug(slug);

    if (!news) {
        notFound(); // Redirige vers une page 404 si le slug n'existe pas
    }

    //On veut faire persister l'état du filtre lors de la redirection en cliquant sur la flèche retour
    const { fromStatus } = await searchParams;
    const backUrl =
        fromStatus && fromStatus !== "all"
            ? `/news?status=${fromStatus}`
            : "/news";

    return (
        <div className="space-y-6 p-6 overflow-auto">
            {/* Barre d'outils supérieure */}
            <div className="flex items-center justify-between">
                <Link href={backUrl}>
                    <Button variant="ghost" className="gap-2">
                        <ArrowLeft size={16} /> Retour aux articles
                    </Button>
                </Link>
                <div className="flex gap-3">
                    <StatusToggle news={news} initialStatus={news.status} />
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="gap-2">
                        <Eye size={16} /> Voir sur le site
                    </Button>
                    <EditNewsButton item={news} />
                    <DeleteNewsDetailButton id={news._id} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Colonne Principale : Contenu */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="pt-0">
                        <div className="relative w-full h-[350px] overflow-hidden rounded-t-xl">
                            <Image
                                src={news.urlImage || "/latte.jpg"}
                                alt={news.title}
                                fill
                                unoptimized
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                className="object-cover"
                                priority
                            />
                        </div>
                        <CardHeader className="space-y-4">
                            <div className="flex gap-2">
                                <Badge variant={getVariant(news.status)}>
                                    {getStatus(news.status)}
                                </Badge>
                            </div>
                            <CardTitle className="text-3xl font-bold">
                                {news.title}
                            </CardTitle>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <div className="flex items-center gap-1">
                                    <CalendarDays size={14} />
                                    Posté le{" "}
                                    {new Date(
                                        news.createdAt
                                    ).toLocaleDateString("fr-FR")}
                                </div>
                                <div className="flex items-center gap-1">
                                    <FileText size={14} />
                                    {news.content.split(" ").length} mots
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="prose prose-sm max-w-none dark:prose-invert">
                                <h4 className="text-lg font-semibold mb-2 text-primary">
                                    Description courte :
                                </h4>
                                <p className="text-muted-foreground mb-6 italic border-l-4 pl-4">
                                    {news.description}
                                </p>
                                <h4 className="text-lg font-semibold mb-2 text-primary">
                                    Corps de l'article :
                                </h4>
                                <div className="whitespace-pre-wrap leading-relaxed text-foreground">
                                    {news.content}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Colonne Latérale : Infos techniques */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">
                                Informations
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between items-center py-2 border-b">
                                <span className="text-sm text-muted-foreground">
                                    Slug
                                </span>
                                <code className="text-[10px] bg-muted px-2 py-1 rounded">
                                    /{news.slug}
                                </code>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b">
                                <span className="text-sm text-muted-foreground">
                                    Dernière modif
                                </span>
                                <span className="text-sm font-medium">
                                    {new Date(
                                        news.updatedAt || news.createdAt
                                    ).toLocaleDateString("fr-FR")}
                                </span>
                            </div>
                            <div className="flex justify-between items-center py-2">
                                <span className="text-sm text-muted-foreground">
                                    ID
                                </span>
                                <span className="text-[10px] text-muted-foreground font-mono">
                                    {news._id.toString()}
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-primary/5 border-primary/20">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Clock className="text-primary" size={18} />{" "}
                                Historique
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm">
                            <p>
                                Cet article a été créé il y a{" "}
                                <strong>
                                    {Math.floor(
                                        (new Date().getTime() -
                                            new Date(
                                                news.createdAt
                                            ).getTime()) /
                                            (1000 * 60 * 60 * 24)
                                    )}
                                </strong>{" "}
                                jours.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
