import { SectionCards } from "@/components/dashboard/section-cards";
import data from "./data.json";

import { ChartAreaInteractive } from "@/components/dashboard/chart-area-interactive";
import { DataTable } from "@/components/dashboard/data-table";
import { getAnalyticsStats } from "@/actions/analytics";

export default async function Page() {
    const analyticsStats = await getAnalyticsStats();

    return (
        <div className="flex flex-1 flex-col overflow-auto">
            <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                    <SectionCards stats={analyticsStats} />
                    <div className="px-4 lg:px-6">
                        <ChartAreaInteractive
                            data={analyticsStats?.usersByDay}
                        />
                    </div>
                    <DataTable data={data} />
                    {/* <TopPages pages={analyticsStats?.topPages ?? []} /> */}
                </div>
            </div>
        </div>
    );
} ////
