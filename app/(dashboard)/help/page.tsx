import {
    IconCoffee,
    IconPhoto,
    IconNews,
    IconPalette,
    IconStar,
    IconEye,
} from "@tabler/icons-react";

export default function HelpPage() {
    return (
        <div className="max-w-2xl space-y-10">
            {/* En-tête */}
            <div>
                <h1 className="text-2xl font-bold mb-1">Démarrage rapide</h1>
                <p className="text-muted-foreground">
                    Bienvenue dans votre espace d'administration. Ce guide vous
                    explique l'essentiel pour prendre en main votre site en
                    quelques minutes.
                </p>
            </div>

            {/* Vue d'ensemble */}
            <section className="space-y-3">
                <h2 className="text-base font-semibold">
                    À quoi sert cet outil ?
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                    Cet espace vous permet de gérer entièrement votre site de
                    restaurant, sans aucune compétence technique. Vous pouvez
                    modifier votre carte, publier des photos, rédiger des
                    actualités et personnaliser l'apparence de votre site — le
                    tout en temps réel.
                </p>
            </section>

            {/* Les grandes sections */}
            <section className="space-y-3">
                <h2 className="text-base font-semibold">
                    Les grandes sections
                </h2>
                <div className="space-y-3">
                    {[
                        {
                            icon: IconCoffee,
                            title: "La Carte",
                            description:
                                "Ajoutez, modifiez ou supprimez vos plats et boissons. Organisez-les par catégorie, indiquez les allergènes, et choisissez quels articles sont visibles sur votre site.",
                        },
                        {
                            icon: IconPhoto,
                            title: "Galerie",
                            description:
                                "Importez vos photos et choisissez lesquelles apparaissent sur votre site. Une photo peut être masquée sans être supprimée.",
                        },
                        {
                            icon: IconNews,
                            title: "Actualités",
                            description:
                                "Rédigez des articles pour informer vos clients : événements, fermetures exceptionnelles, nouvelles saisons...",
                        },
                        {
                            icon: IconPalette,
                            title: "Apparence",
                            description:
                                "Personnalisez les couleurs, les textes et les sections de votre site. Vous pouvez sauvegarder plusieurs versions et basculer entre elles.",
                        },
                    ].map(({ icon: Icon, title, description }) => (
                        <div
                            key={title}
                            className="flex gap-3 p-3 rounded-lg border bg-muted/20"
                        >
                            <div className="mt-0.5 shrink-0">
                                <Icon
                                    size={16}
                                    className="text-muted-foreground"
                                />
                            </div>
                            <div>
                                <p className="text-sm font-medium">{title}</p>
                                <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">
                                    {description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Concept publié / brouillon */}
            <section className="space-y-3">
                <h2 className="text-base font-semibold">Publié et Brouillon</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                    Chaque élément (plat, photo, article) peut être en mode{" "}
                    <span className="font-medium text-foreground">Publié</span>{" "}
                    ou{" "}
                    <span className="font-medium text-foreground">
                        Brouillon
                    </span>
                    .
                </p>
                <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg border bg-green-50 dark:bg-green-950/20 border-green-100 dark:border-green-900">
                        <p className="text-sm font-medium text-green-700 dark:text-green-400 mb-1">
                            ● Publié
                        </p>
                        <p className="text-xs text-green-700/80 dark:text-green-400/80 leading-relaxed">
                            L'élément est visible sur votre site par vos
                            clients.
                        </p>
                    </div>
                    <div className="p-3 rounded-lg border bg-muted/30">
                        <p className="text-sm font-medium text-muted-foreground mb-1">
                            ○ Brouillon
                        </p>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            L'élément est sauvegardé mais invisible sur votre
                            site. Pratique pour préparer à l'avance.
                        </p>
                    </div>
                </div>
            </section>

            {/* Prévisualisation */}
            <section className="space-y-3">
                <h2 className="text-base font-semibold flex items-center gap-2">
                    <IconEye size={16} />
                    Prévisualiser votre site
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                    Sur les pages{" "}
                    <span className="font-medium text-foreground">Carte</span>{" "}
                    et{" "}
                    <span className="font-medium text-foreground">
                        Apparence
                    </span>
                    , un bouton{" "}
                    <span className="font-medium text-foreground">Aperçu</span>{" "}
                    vous permet de voir votre site tel qu'il apparaîtra à vos
                    clients — sans quitter l'administration.
                </p>
                <div className="p-3 rounded-lg border border-blue-100 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-900">
                    <p className="text-xs text-blue-700 dark:text-blue-400 leading-relaxed">
                        💡 L'aperçu vous montre vos modifications en cours, y
                        compris les éléments encore en brouillon. C'est votre
                        espace de test avant publication.
                    </p>
                </div>
            </section>

            {/* Suggestion du moment */}
            <section className="space-y-3">
                <h2 className="text-base font-semibold flex items-center gap-2">
                    <IconStar size={16} />
                    La suggestion du moment
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                    Vous pouvez mettre un seul plat en avant sur votre page
                    d'accueil. Il apparaîtra comme{" "}
                    <span className="font-medium text-foreground">
                        suggestion du moment
                    </span>{" "}
                    pour attirer l'attention de vos visiteurs. Pour l'activer,
                    cliquez sur l'étoile ★ à côté d'un article dans la Carte.
                </p>
            </section>

            {/* Checklist premier lancement */}
            <section className="space-y-3">
                <h2 className="text-base font-semibold">
                    ✅ Par où commencer ?
                </h2>
                <p className="text-sm text-muted-foreground mb-2">
                    Si c'est votre première connexion, voici l'ordre recommandé
                    :
                </p>
                <ol className="space-y-2">
                    {[
                        "Allez dans Apparence et choisissez vos couleurs et polices.",
                        "Ajoutez vos catégories de menu (ex: Entrées, Plats, Desserts, Boissons).",
                        "Ajoutez vos plats et boissons dans La Carte, puis publiez-les.",
                        "Importez quelques photos dans la Galerie et publiez-les.",
                        "Mettez votre plat phare en Suggestion du moment.",
                        "Prévisualisez votre site et vérifiez que tout est correct.",
                    ].map((step, i) => (
                        <li
                            key={i}
                            className="flex gap-3 text-sm text-muted-foreground"
                        >
                            <span className="shrink-0 w-5 h-5 rounded-full bg-muted flex items-center justify-center text-xs font-medium text-foreground">
                                {i + 1}
                            </span>
                            <span className="leading-relaxed">{step}</span>
                        </li>
                    ))}
                </ol>
            </section>
        </div>
    );
}
