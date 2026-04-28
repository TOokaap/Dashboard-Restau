"use client";

import { useState } from "react";
import { toast } from "sonner";
import { updateEtablissementFeatures } from "@/actions/etablissement";
import type { IFeatures } from "@/models/etablissement.schema";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

const FEATURE_LABELS: {
    key: keyof IFeatures;
    label: string;
    description: string;
}[] = [
    { key: "menu", label: "Menu", description: "Page carte et catégories" },
    {
        key: "events",
        label: "Évènements",
        description: "Page évènements et agenda",
    },
    { key: "news", label: "Actualités", description: "Page news et articles" },
    { key: "gallery", label: "Galerie", description: "Page galerie photos" },
    {
        key: "reservations",
        label: "Réservations",
        description: "Module de réservation en ligne",
    },
];

type EtablissementWithFeatures = {
    _id: string;
    name: string;
    features?: IFeatures;
};

const DEFAULT_FEATURES: IFeatures = {
    menu: true,
    events: true,
    news: true,
    gallery: true,
    reservations: true,
};

export function SuperadminFeaturesEditor({
    etablissements,
}: {
    etablissements: EtablissementWithFeatures[];
}) {
    const [featuresMap, setFeaturesMap] = useState<Record<string, IFeatures>>(
        Object.fromEntries(
            etablissements.map((e) => [
                e._id,
                e.features ?? { ...DEFAULT_FEATURES },
            ])
        )
    );
    const [loadingKey, setLoadingKey] = useState<string | null>(null);

    const handleToggle = async (
        etablissementId: string,
        featureKey: keyof IFeatures,
        value: boolean
    ) => {
        const key = `${etablissementId}.${featureKey}`;
        setLoadingKey(key);

        const current = featuresMap[etablissementId];
        const updated: IFeatures = { ...current, [featureKey]: value };

        setFeaturesMap((prev) => ({
            ...prev,
            [etablissementId]: updated,
        }));

        const result = await updateEtablissementFeatures(
            etablissementId,
            updated
        );

        if (!result.success) {
            toast.error(result.error ?? "Erreur lors de la mise à jour.");
            // rollback
            setFeaturesMap((prev) => ({
                ...prev,
                [etablissementId]: current,
            }));
        }

        setLoadingKey(null);
    };

    return (
        <div className="space-y-6">
            {etablissements.map((etab) => {
                const features = featuresMap[etab._id];
                return (
                    <Card key={etab._id}>
                        <CardHeader>
                            <CardTitle>{etab.name}</CardTitle>
                            <CardDescription className="text-xs font-mono text-muted-foreground">
                                {etab._id}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {FEATURE_LABELS.map(
                                ({ key, label, description }) => {
                                    const switchKey = `${etab._id}.${key}`;
                                    const isLoading = loadingKey === switchKey;
                                    return (
                                        <div
                                            key={key}
                                            className="flex items-center justify-between"
                                        >
                                            <div>
                                                <Label className="font-medium">
                                                    {label}
                                                </Label>
                                                <p className="text-xs text-muted-foreground">
                                                    {description}
                                                </p>
                                            </div>
                                            <Switch
                                                checked={features[key]}
                                                disabled={isLoading}
                                                onCheckedChange={(v) =>
                                                    handleToggle(
                                                        etab._id,
                                                        key,
                                                        v
                                                    )
                                                }
                                            />
                                        </div>
                                    );
                                }
                            )}
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
