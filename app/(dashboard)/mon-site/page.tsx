import { getSiteConfig, getAllSiteConfigs } from "@/actions/siteConfig";
import { getEtablissement } from "@/actions/etablissement";
import { SiteConfigEditor } from "@/components/dashboard/mon-site/SiteConfigEditor";

export default async function MonSitePage() {
    const [config, allConfigs, etablissement] = await Promise.all([
        getSiteConfig(),
        getAllSiteConfigs(),
        getEtablissement(),
    ]);

    return (
        <div className="h-full overflow-hidden">
            <SiteConfigEditor
                config={config}
                allConfigs={allConfigs}
                siteUrl={etablissement?.siteUrl ?? null}
            />
        </div>
    );
}
