// app/admin/help/carte/ajouter/page.tsx

export default function HelpCarteAjouterPage() {
    return (
        <div className="max-w-2xl space-y-10">
            {/* En-tête */}
            <div>
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
                    La Carte
                </p>
                <h1 className="text-2xl font-bold mb-1">Ajouter un article</h1>
                <p className="text-muted-foreground text-sm leading-relaxed">
                    Un article peut être un plat, une boisson ou tout autre
                    élément que vous proposez. Voici comment en créer un pas à
                    pas.
                </p>
            </div>

            {/* Étapes */}
            <section className="space-y-6">
                <h2 className="text-base font-semibold">Étapes</h2>

                <ol className="space-y-6">
                    {/* Étape 1 */}
                    <li className="flex gap-4">
                        <span className="shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-semibold">
                            1
                        </span>
                        <div className="space-y-1">
                            <p className="text-sm font-medium">
                                Ouvrir le formulaire d'ajout
                            </p>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Depuis la page{" "}
                                <span className="font-medium text-foreground">
                                    Carte
                                </span>
                                , cliquez sur le bouton{" "}
                                <span className="font-medium text-foreground">
                                    + Ajouter
                                </span>{" "}
                                en haut à droite. Une fenêtre s'ouvre.
                            </p>
                        </div>
                    </li>

                    {/* Étape 2 */}
                    <li className="flex gap-4">
                        <span className="shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-semibold">
                            2
                        </span>
                        <div className="space-y-1">
                            <p className="text-sm font-medium">
                                Choisir la catégorie
                            </p>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Sélectionnez la catégorie à laquelle appartient
                                l'article (ex : Entrées, Plats, Desserts). Si
                                vous êtes déjà dans une catégorie, elle est
                                pré-sélectionnée automatiquement.
                            </p>
                        </div>
                    </li>

                    {/* Étape 3 */}
                    <li className="flex gap-4">
                        <span className="shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-semibold">
                            3
                        </span>
                        <div className="space-y-1">
                            <p className="text-sm font-medium">
                                Remplir les informations
                            </p>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Renseignez les champs suivants :
                            </p>
                            <ul className="mt-2 space-y-2">
                                {[
                                    {
                                        label: "Nom",
                                        desc: "Le nom de l'article tel qu'il apparaîtra sur le site.",
                                        required: true,
                                    },
                                    {
                                        label: "Description",
                                        desc: "Une courte description des ingrédients ou de la composition.",
                                        required: false,
                                    },
                                    {
                                        label: "Prix",
                                        desc: "Le prix en euros. Utilisez un point pour les centimes (ex : 12.50).",
                                        required: true,
                                    },
                                ].map(({ label, desc, required }) => (
                                    <li
                                        key={label}
                                        className="flex gap-2 text-sm text-muted-foreground"
                                    >
                                        <span className="shrink-0 font-medium text-foreground w-24">
                                            {label}
                                            {required && (
                                                <span className="text-red-400 ml-0.5">
                                                    *
                                                </span>
                                            )}
                                        </span>
                                        <span>{desc}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </li>

                    {/* Étape 4 */}
                    <li className="flex gap-4">
                        <span className="shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-semibold">
                            4
                        </span>
                        <div className="space-y-1">
                            <p className="text-sm font-medium">
                                Ajouter les allergènes et labels{" "}
                                <span className="text-muted-foreground font-normal">
                                    (facultatif)
                                </span>
                            </p>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Indiquez les allergènes présents dans l'article
                                (gluten, lactose, fruits à coque...). Vous
                                pouvez aussi ajouter des labels comme{" "}
                                <span className="font-medium text-foreground">
                                    Végétarien
                                </span>{" "}
                                ou{" "}
                                <span className="font-medium text-foreground">
                                    Fait maison
                                </span>{" "}
                                pour informer vos clients.
                            </p>
                        </div>
                    </li>

                    {/* Étape 5 */}
                    <li className="flex gap-4">
                        <span className="shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-semibold">
                            5
                        </span>
                        <div className="space-y-1">
                            <p className="text-sm font-medium">Valider</p>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Cliquez sur{" "}
                                <span className="font-medium text-foreground">
                                    Ajouter
                                </span>
                                . L'article est créé en mode{" "}
                                <span className="font-medium text-foreground">
                                    Brouillon
                                </span>{" "}
                                — il n'est pas encore visible sur votre site.
                            </p>
                        </div>
                    </li>
                </ol>
            </section>

            {/* Publier l'article */}
            <section className="space-y-3">
                <h2 className="text-base font-semibold">
                    Rendre l'article visible
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                    Une fois l'article créé, il apparaît dans votre liste en
                    mode Brouillon. Pour le rendre visible sur votre site :
                </p>
                <ol className="space-y-2">
                    {[
                        "Retrouvez l'article dans la liste.",
                        "Cliquez sur le bouton Modifier (icône crayon).",
                        "Apportez vos dernières modifications si besoin.",
                        "Cliquez sur Publier — l'article est maintenant visible sur votre site.",
                    ].map((step, i) => (
                        <li
                            key={i}
                            className="flex gap-3 text-sm text-muted-foreground"
                        >
                            <span className="shrink-0 w-5 h-5 rounded-full bg-muted flex items-center justify-center text-xs font-medium text-foreground">
                                {i + 1}
                            </span>
                            <span>{step}</span>
                        </li>
                    ))}
                </ol>
            </section>

            {/* Bon à savoir */}
            <section className="space-y-3">
                <h2 className="text-base font-semibold">Bon à savoir</h2>
                <div className="space-y-2">
                    {[
                        "Un article en Brouillon est sauvegardé et visible dans votre admin, mais invisible pour vos clients.",
                        "Vous pouvez ajouter une photo à l'article après sa création, depuis la fiche de modification.",
                        "Si vous souhaitez temporairement retirer un article sans le supprimer, passez-le en Brouillon.",
                    ].map((tip, i) => (
                        <div
                            key={i}
                            className="flex gap-2 p-3 rounded-lg bg-muted/30 border text-xs text-muted-foreground leading-relaxed"
                        >
                            <span>💡</span>
                            <span>{tip}</span>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
