import { getPhotos } from "@/actions/gallery";
import AddPicture from "@/components/dashboard/gallery/AddPicture";
import GalleryActions from "@/components/dashboard/gallery/GalleryAction";
import GalleryFilters from "@/components/dashboard/gallery/GalleryFilters";
import TogglePublish from "@/components/dashboard/gallery/TogglePublish";
import { Card, CardContent } from "@/components/ui/card";
import { photoItem } from "@/models/photo.schema";

import Image from "next/image";

export default async function NewsSection({
    searchParams,
}: {
    searchParams: Promise<{ status?: string }>;
}) {
    const resolvedParams = await searchParams;
    const status = resolvedParams.status || "all";
    const photosData = await getPhotos(status);

    if ("success" in photosData && !photosData.success) {
        return <div>Pas d'articles</div>;
    }

    const photos = photosData as photoItem[];

    return (
        /* Padding réduit sur mobile (p-4 au lieu de p-6) */
        <div className="space-y-6 p-4 md:p-6 overflow-auto">
            {/* Header : Stack vertical sur mobile, horizontal sur tablette+ */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                        Galerie
                    </h1>
                    <p className="text-sm md:text-base text-muted-foreground">
                        Gérez les photos de votre établissement que vous exposez
                        sur votre site.
                    </p>
                </div>
                {/* Le bouton s'aligne à gauche sur mobile, à droite sur desktop */}
                <div className="w-fit">
                    <AddPicture />
                </div>
            </div>

            {/* filtres : Le ToggleGroup de shadcn gère généralement bien l'overflow ou le wrap */}
            <div className="overflow-x-auto pb-2">
                <GalleryFilters />
            </div>

            {/* LISTE DES ARTICLES : 1 colonne mobile, 2 tablettes, 3 desktop */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {photos.map((item) => (
                    <div key={item._id} className="relative group">
                        <Card className="overflow-hidden py-0.5 transition-all hover:shadow-md min-h-[550px] flex flex-col gap-2">
                            <div className="px-2 pt-2">
                                <div className="relative w-full h-90 overflow-hidden rounded-xl">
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

                            <CardContent className="px-6 py-4 flex flex-col flex-1">
                                <div className="flex items-start justify-between gap-2 mb-3">
                                    <h3 className="font-bold text-lg line-clamp-2 leading-tight hover:text-primary transition-colors">
                                        {item.title}
                                    </h3>

                                    <GalleryActions item={item} />
                                </div>

                                <div className="flex-1">
                                    <p className="text-sm text-muted-foreground line-clamp-1 leading-relaxed overflow-hidden">
                                        {item.alt}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-4 border-t mt-auto">
                                    {/* <Badge variant={getVariant(item.status)}>
                                        {getStatus(item.status)}
                                    </Badge> */}
                                    <TogglePublish photo={item} />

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
