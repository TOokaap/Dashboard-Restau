import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { IconHelp } from "@tabler/icons-react";

import { getMenuAdmin } from "@/actions/menu";

import { getLabels } from "@/actions/labels";

import { getAllergenes } from "@/actions/allergene";
import { getCategories } from "@/actions/category";

import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { TriangleAlert } from "lucide-react";
import { menuItem } from "@/models/menu.schema";
import { QRCodeGenerator } from "@/components/dashboard/menuSection/QRcode/QRCodeGenerator";
import PreviewDialog from "@/components/dashboard/menuSection/PreviewDialog";
import { AddMenuItemDialog } from "@/components/dashboard/menuSection/AddDrink";
import MenuFilters from "@/components/dashboard/menuSection/MenuFilters";
import { SearchBar } from "@/components/dashboard/menuSection/searchBar/SearchBar";
import MenuTable from "@/components/dashboard/menuSection/MenuTable";
import { getEtablissement } from "@/actions/etablissement";

export default async function MenuPage({
    searchParams,
}: {
    searchParams: Promise<{ menu?: string; sub?: string; searchText?: string }>;
}) {
    const resolvedParams = await searchParams;
    const menu = resolvedParams.menu || "all";
    const sub = resolvedParams.sub || "all";
    const searchText = resolvedParams.searchText || "";

    //On récupère la catégorie dans laquelle on est dans l'url
    const actualCategory = sub !== "all" ? sub : menu;

    const [allItems, allergenes, labels, categoriesData, etablissement] =
        await Promise.all([
            // getMenu(menu, sub, true, searchText),
            getMenuAdmin(true),
            getAllergenes(),
            getLabels(),
            getCategories(),
            getEtablissement(),
        ]);

    const allergenesList = allergenes.success ? allergenes.allergenes : [];
    const labelsList = labels.success ? labels.labels : [];
    const categories = categoriesData.success
        ? categoriesData.categoryTree ?? []
        : [];

    if (!allItems) {
        return <div>Pas d'articles</div>;
    }

    // const items = menuData as menuItem[];

    const itemFeatured = allItems.find((item: menuItem) => item.isFeatured);

    //Génération des titres dynamiques
    const titles: Record<string, string> = {
        barista: "Menu Côté Barista",
        cuisine: "Menu Côté Cuisine",
        all: "Tous vos éléments",
    };

    //Génération des descriptions dynamiques
    const descriptions: Record<string, string> = {
        barista:
            "Gérez vos cafés, thés et boissons artisanales de votre établissement.",
        cuisine: "Gérez les plats que vous proposez.",
        all: "Gérez les éléments de votre menu.",
    };

    return (
        <div className="gap-6 p-4 md:p-6 h-full overflow-hidden flex flex-col min-h-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl  md:text-3xl font-bold tracking-tight">
                        Gestion de la Carte
                    </h1>
                    <p className="text-sm md:text-base text-muted-foreground">
                        Gérez les articles de votre menu de votre établissement.
                    </p>
                </div>

                <div className="w-fit flex gap-2">
                    <QRCodeGenerator restaurantSlug="test" />
                    <PreviewDialog siteUrl={etablissement?.siteUrl} />
                    <AddMenuItemDialog
                        categories={categories}
                        actualCategory={actualCategory}
                    />
                </div>
            </div>

            <div className="w-full flex justify-between">
                <MenuFilters categories={categories} />
                {/* Encart suggestion du chef */}
                <div>
                    {itemFeatured?.title ? (
                        <div className="flex flex-col gap-2 border-l-2 border-primary pl-4 py-1 max-w-md min-w-sm group">
                            {/* Label et Titre */}
                            <div className="space-y-0.5">
                                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                                    Suggestion active
                                </span>
                                <h4 className="text-sm font-semibold text-foreground leading-tight">
                                    {itemFeatured.title || "Aucune sélection"}
                                </h4>
                            </div>

                            {/* Alerte contextuelle (Affichée seulement si pas de photo) */}

                            {!itemFeatured.urlPhoto && (
                                <div className="flex items-center gap-2 mt-1 px-2 py-1.5 rounded-md bg-orange-50 border border-orange-100/50">
                                    <TriangleAlert
                                        size={12}
                                        className="text-orange-600 shrink-0"
                                    />
                                    <p className="text-[11px] text-orange-700 leading-snug">
                                        <span className="font-medium">
                                            Photo manquante.
                                        </span>{" "}
                                        L'affichage sur le site est limité.
                                    </p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center gap-3 text-slate-400 text-sm py-2">
                            <Tooltip delayDuration={250}>
                                <TooltipTrigger asChild>
                                    {/* L'icône est plus discrète avec une opacité réduite */}
                                    <IconHelp
                                        size={16}
                                        className="opacity-70 hover:opacity-100 transition-opacity"
                                    />
                                </TooltipTrigger>
                                <TooltipContent
                                    side="top"
                                    className="text-foreground border-none shadow-[0_2px_10px_0px_rgba(0,0,0,0.4)] px-3 py-2 text-[12px] max-w-[200px]"
                                >
                                    <p className="leading-snug">
                                        Mettez un article en avant pour
                                        l'afficher en
                                        <span className="text-primary font-medium">
                                            {" "}
                                            suggestion du moment{" "}
                                        </span>
                                        sur votre page d'accueil.
                                    </p>
                                </TooltipContent>
                            </Tooltip>
                            <span className="italic">
                                Aucun article mis en avant pour le moment
                            </span>
                        </div>
                    )}
                </div>
            </div>

            <Card className="flex flex-col flex-1 min-h-0 overflow-hidden mb-0">
                <CardHeader className="flex justify-between">
                    <div className="flex-col space-y-2">
                        <CardTitle>{titles[menu] || titles.all}</CardTitle>
                        <CardDescription>
                            {descriptions[menu] || descriptions.all}
                        </CardDescription>
                    </div>

                    <SearchBar menu={menu} sub={sub} />
                </CardHeader>
                <CardContent className="flex-1 overflow-auto min-h-0 pt-0">
                    <MenuTable
                        allItems={allItems}
                        allergenesList={allergenesList}
                        labelsList={labelsList}
                        categories={categories}
                    />
                </CardContent>
            </Card>
        </div>
    );
}
