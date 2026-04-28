import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react";

import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardAction,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { AnalyticsStats } from "@/app/actions/analytics";

export function SectionCards({ stats }: { stats: AnalyticsStats | null }) {
    function parseSessionDuration(duration: string): number {
        const match = duration.match(/(\d+)m(\d+)s/);
        if (!match) return 0;
        return parseInt(match[1]) * 60 + parseInt(match[2]);
    }

    const durationSeconds = stats
        ? parseSessionDuration(stats.avgSessionDuration)
        : 0;
    const isGoodDuration = durationSeconds >= 120;

    const pagesPerSession =
        stats && stats.sessions > 0
            ? (stats.pageViews / stats.sessions).toFixed(1)
            : null;

    const isGoodEngagement =
        stats && stats.sessions > 0
            ? stats.pageViews / stats.sessions >= 1.5
            : false;

    return (
        <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
            <Card className="@container/card">
                <CardHeader>
                    <CardDescription>Visiteurs uniques</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                        {stats?.totalUsers.toLocaleString("fr-FR") ?? "-"}
                    </CardTitle>
                    {/* <CardAction>
                        <Badge variant="outline">
                            <IconTrendingUp />
                            +12.5%
                        </Badge>
                    </CardAction> */}
                </CardHeader>
                <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="text-muted-foreground">
                        28 derniers jours
                    </div>
                    {/* <div className="line-clamp-1 flex gap-2 font-medium">
                        Trending up this month{" "}
                        <IconTrendingUp className="size-4" />
                    </div>
                    <div className="text-muted-foreground">
                        Visitors for the last 6 months
                    </div> */}
                </CardFooter>
            </Card>
            <Card className="@container/card">
                <CardHeader>
                    <CardDescription>Pages vues par session</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                        {pagesPerSession ?? "—"}
                    </CardTitle>
                    {/* <CardAction>
                        <Badge variant="outline">
                            {isGoodEngagement ? (
                                <IconTrendingUp />
                            ) : (
                                <IconTrendingDown />
                            )}
                            {pagesPerSession ?? "—"}
                        </Badge>
                    </CardAction> */}
                </CardHeader>
                <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    {isGoodEngagement ? (
                        <div className="line-clamp-1 flex gap-2 font-medium">
                            Bonne navigation{" "}
                            <IconTrendingUp className="size-4" />
                        </div>
                    ) : (
                        <div className="line-clamp-1 flex gap-2 font-medium">
                            Navigation à améliorer{" "}
                            <IconTrendingDown className="size-4" />
                        </div>
                    )}
                    <div className="text-muted-foreground">
                        28 derniers jours
                    </div>
                </CardFooter>
            </Card>
            <Card className="@container/card">
                <CardHeader>
                    <CardDescription>Active Accounts</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                        45,678
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline">
                            <IconTrendingUp />
                            +12.5%
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="line-clamp-1 flex gap-2 font-medium">
                        Strong user retention{" "}
                        <IconTrendingUp className="size-4" />
                    </div>
                    <div className="text-muted-foreground">
                        Engagement exceed targets
                    </div>
                </CardFooter>
            </Card>
            <Card className="@container/card">
                <CardHeader>
                    <CardDescription>Durée moy. session</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                        {stats?.avgSessionDuration ?? "—"}
                    </CardTitle>
                    {/* <CardAction>
                        <Badge variant="outline">
                            <IconTrendingUp />
                            +4.5%
                        </Badge>
                    </CardAction> */}
                </CardHeader>
                <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    {isGoodDuration ? (
                        <div className="line-clamp-1 flex gap-2 font-medium">
                            Bon engagement des visiteurs
                            <IconTrendingUp className="size-4" />
                        </div>
                    ) : (
                        <div className="line-clamp-1 flex gap-2 font-medium">
                            Engagement à améliorer
                            <IconTrendingDown className="size-4" />
                        </div>
                    )}
                    {/* <div className="line-clamp-1 flex gap-2 font-medium">
                        Steady performance increase{" "}
                        
                        <IconTrendingUp className="size-4" />
                    </div>
                    <div className="text-muted-foreground">
                        Meets growth projections
                    </div> */}
                    <div className="text-muted-foreground">
                        28 derniers jours
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}
