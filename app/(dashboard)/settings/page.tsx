import { getEtablissement } from "@/actions/etablissement";
import { EtablissementForm } from "@/components/dashboard/settings/etablissement/EtablissementForm";

export default async function SettingsPage() {
    const etablissement = await getEtablissement();
    return (
        <div className="max-w-2xl flex flex-col gap-8">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold">Établissement</h1>
                <p className="text-muted-foreground text-sm">
                    Informations générales de votre établissement affichées sur
                    le site public.
                </p>
            </div>
            <EtablissementForm etablissement={etablissement} />
        </div>
    );
}
