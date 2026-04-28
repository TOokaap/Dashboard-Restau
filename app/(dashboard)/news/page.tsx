import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getNews } from "@/actions/news";
import Image from "next/image";
import Link from "next/link";
import { getStatus, getVariant } from "@/lib/utils";
import { newsItem } from "@/models/news.schema";
import AddNews from "@/components/dashboard/news/AddNews";
import NewsFilters from "@/components/dashboard/news/NewsFilters";
import NewsActions from "@/components/dashboard/news/NewsActions";

export default async function NewsSection({
    searchParams,
}: {
    searchParams: Promise<{ status?: string }>;
}) {
    const resolvedParams = await searchParams;
    const status = resolvedParams.status || "all";
    const newsData = await getNews(status);

    if ("success" in newsData && !newsData.success) {
        return <div>Pas d'articles</div>;
    }

    const news = newsData as newsItem[];

    return (
        /* Padding réduit sur mobile (p-4 au lieu de p-6) */
        <div className="space-y-6 p-4 md:p-6 overflow-auto">
            {/* Header : Stack vertical sur mobile, horizontal sur tablette+ */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                        Actualités
                    </h1>
                    <p className="text-sm md:text-base text-muted-foreground">
                        Gérez les articles et les annonces de votre
                        établissement.
                    </p>
                </div>
                {/* Le bouton s'aligne à gauche sur mobile, à droite sur desktop */}
                <div className="w-fit">
                    <AddNews />
                </div>
            </div>

            {/* filtres : Le ToggleGroup de shadcn gère généralement bien l'overflow ou le wrap */}
            <div className="overflow-x-auto pb-2">
                <NewsFilters />
            </div>

            {/* LISTE DES ARTICLES : 1 colonne mobile, 2 tablettes, 3 desktop */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {news.map((item) => (
                    <div key={item._id} className="relative group">
                        <Card className="overflow-hidden transition-all hover:shadow-md h-[450px] flex flex-col">
                            <Link
                                href={`/news/${item.slug}?fromStatus=${status}`}
                                className="cursor-pointer"
                            >
                                <div className="px-4">
                                    <div className="relative w-full h-48 overflow-hidden rounded-xl">
                                        <Image
                                            src={item.urlImage || "/latte.jpg"}
                                            alt={item.title}
                                            fill
                                            unoptimized
                                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                            className="object-cover transition-transform group-hover:scale-105"
                                        />
                                    </div>
                                </div>
                            </Link>

                            <CardContent className="p-6 flex flex-col flex-1 min-h-[200px]">
                                <div className="flex items-start justify-between gap-2 mb-3">
                                    <Link
                                        href={`/news/${item.slug}?fromStatus=${status}`}
                                        className="flex-1"
                                    >
                                        <h3 className="font-bold text-lg line-clamp-2 leading-tight hover:text-primary transition-colors">
                                            {item.title}
                                        </h3>
                                    </Link>
                                    <NewsActions item={item} />
                                </div>

                                <div className="flex-1">
                                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-2 overflow-hidden">
                                        {item.description}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-4 border-t mt-auto">
                                    <Badge variant={getVariant(item.status)}>
                                        {getStatus(item.status)}
                                    </Badge>
                                    <p className="text-[11px] text-muted-foreground italic">
                                        {new Date(
                                            item.createdAt
                                        ).toLocaleDateString("fr-FR", {
                                            day: "numeric",
                                            month: "short",
                                            year: "numeric",
                                        })}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                ))}
            </div>
        </div>
    );
}
