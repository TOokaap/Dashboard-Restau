"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
    IconBrandInstagram,
    IconBrandFacebook,
    IconBrandTiktok,
} from "@tabler/icons-react";
import { Globe } from "lucide-react";
import { EtablissementDTO, saveEtablissement } from "@/actions/etablissement";

const DEFAULT: EtablissementDTO = {
    name: "",
    address: "",
    phone: "",
    email: "",
    description: "",
    mapEmbedUrl: "",
    features: {
        menu: true,
        events: true,
        news: true,
        gallery: true,
        reservations: true,
    },
    socialLinks: {
        instagram: "",
        facebook: "",
        tiktok: "",
        tripadvisor: "",
    },
};

export function EtablissementForm({
    etablissement,
}: {
    etablissement: EtablissementDTO | null;
}) {
    const router = useRouter();
    const [form, setForm] = useState<EtablissementDTO>(
        etablissement ?? DEFAULT
    );
    const [loading, setLoading] = useState(false);

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    }

    function handleSocialChange(e: React.ChangeEvent<HTMLInputElement>) {
        setForm((prev) => ({
            ...prev,
            socialLinks: {
                ...prev.socialLinks,
                [e.target.name]: e.target.value,
            },
        }));
    }

    async function handleSubmit() {
        setLoading(true);
        const result = await saveEtablissement(form);
        setLoading(false);
        if (result.success) {
            toast.success("Établissement mis à jour.");
            router.refresh();
        } else {
            toast.error(result.error);
        }
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Informations générales */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">
                        Informations générales
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="name">Nom de l'établissement</Label>
                        <Input
                            id="name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Le Petit Café"
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="address">Adresse</Label>
                        <Input
                            id="address"
                            name="address"
                            value={form.address}
                            onChange={handleChange}
                            placeholder="12 rue de la Paix, 75001 Paris"
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="mapEmbedUrl">
                            Lien d'intégration Google Maps
                        </Label>
                        <Input
                            id="mapEmbedUrl"
                            name="mapEmbedUrl"
                            value={form.mapEmbedUrl ?? ""}
                            onChange={handleChange}
                            placeholder="https://www.google.com/maps/embed?..."
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="phone">Téléphone</Label>
                            <Input
                                id="phone"
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="06 12 34 56 78"
                            />
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="email">Email de contact</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="contact@restaurant.fr"
                            />
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="description">Description courte</Label>
                        <Textarea
                            id="description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Une courte description de votre établissement..."
                            rows={3}
                        />
                        <p className="text-xs text-muted-foreground">
                            {form.description?.length ?? 0}/500 caractères
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Réseaux sociaux */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Réseaux sociaux</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                        <IconBrandInstagram
                            size={18}
                            className="text-muted-foreground shrink-0"
                        />
                        <Input
                            name="instagram"
                            value={form.socialLinks.instagram ?? ""}
                            onChange={handleSocialChange}
                            placeholder="https://instagram.com/monrestaurant"
                        />
                    </div>
                    <div className="flex items-center gap-3">
                        <IconBrandFacebook
                            size={18}
                            className="text-muted-foreground shrink-0"
                        />
                        <Input
                            name="facebook"
                            value={form.socialLinks.facebook ?? ""}
                            onChange={handleSocialChange}
                            placeholder="https://facebook.com/monrestaurant"
                        />
                    </div>
                    <div className="flex items-center gap-3">
                        <IconBrandTiktok
                            size={18}
                            className="text-muted-foreground shrink-0"
                        />
                        <Input
                            name="tiktok"
                            value={form.socialLinks.tiktok ?? ""}
                            onChange={handleSocialChange}
                            placeholder="https://tiktok.com/monrestaurant"
                        />
                    </div>
                    <div className="flex items-center gap-3">
                        <Globe
                            size={18}
                            className="text-muted-foreground shrink-0"
                        />
                        <Input
                            name="tripadvisor"
                            value={form.socialLinks.tripadvisor ?? ""}
                            onChange={handleSocialChange}
                            placeholder="https://tripadvisor.com/monrestaurant"
                        />
                    </div>
                    {/* <div className="flex items-center gap-3">
                        <Globe
                            size={18}
                            className="text-muted-foreground shrink-0"
                        />
                        <Input
                            name="thefork"
                            value={form.socialLinks.thefork ?? ""}
                            onChange={handleSocialChange}
                            placeholder="https://thefork.com/monrestaurant"
                        />
                    </div> */}
                </CardContent>
            </Card>

            <Button onClick={handleSubmit} disabled={loading} className="w-fit">
                Sauvegarder
            </Button>
        </div>
    );
}
