import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getAllEtablissements } from "@/actions/etablissement";
import { SuperadminFeaturesEditor } from "@/components/superadmin/SuperadminFeaturesEditor";

export default async function SuperadminPage() {
    const session = await auth();
    if ((session?.user as any)?.role !== "superadmin") {
        redirect("/");
    }

    const etablissements = await getAllEtablissements();

    return (
        <div className="p-8 mx-auto space-y-8 w-full">
            <div>
                <h1 className="text-2xl font-bold">Gestion des modules</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Activez ou désactivez les fonctionnalités pour chaque
                    établissement client.
                </p>
            </div>
            <div className="grid grid-cols-2 overflow-auto">
                <SuperadminFeaturesEditor etablissements={etablissements} />
            </div>
        </div>
    );
}
