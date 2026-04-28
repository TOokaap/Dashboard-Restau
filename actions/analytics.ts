"use server";

import { BetaAnalyticsDataClient } from "@google-analytics/data";

const analyticsClient = new BetaAnalyticsDataClient({
    credentials: {
        client_email: process.env.GA_CLIENT_EMAIL,
        private_key: process.env.GA_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    },
});

const propertyId = process.env.GA_PROPERTY_ID;

export interface AnalyticsStats {
    totalUsers: number;
    pageViews: number;
    sessions: number;
    avgSessionDuration: string;
    topPages: {
        page: string;
        views: number;
        users: number;
        engagementRate: string;
    }[];

    usersByDay: { date: string; users: number }[];
}

export async function getAnalyticsStats(
    days = 28
): Promise<AnalyticsStats | null> {
    if (!propertyId || !process.env.GA_CLIENT_EMAIL) return null;

    try {
        const [response] = await analyticsClient.runReport({
            property: `properties/${propertyId}`,
            dateRanges: [{ startDate: `${days}daysAgo`, endDate: "today" }],
            metrics: [
                { name: "totalUsers" },
                { name: "screenPageViews" },
                { name: "sessions" },
                { name: "averageSessionDuration" },
            ],
        });

        const metrics = response.rows?.[0]?.metricValues;
        const totalUsers = parseInt(metrics?.[0]?.value ?? "0");
        const pageViews = parseInt(metrics?.[1]?.value ?? "0");
        const sessions = parseInt(metrics?.[2]?.value ?? "0");
        const avgSeconds = parseFloat(metrics?.[3]?.value ?? "0");
        const avgSessionDuration = `${Math.floor(avgSeconds / 60)}m${Math.floor(
            avgSeconds % 60
        )}s`;

        // Top pages
        const [pagesResponse] = await analyticsClient.runReport({
            property: `properties/${propertyId}`,
            dateRanges: [{ startDate: `${days}daysAgo`, endDate: "today" }],
            dimensions: [{ name: "pagePath" }],
            metrics: [
                { name: "screenPageViews" },
                { name: "totalUsers" },
                { name: "engagementRate" },
            ],
            orderBys: [
                { metric: { metricName: "screenPageViews" }, desc: true },
            ],
            limit: 5,
        });

        const topPages = (pagesResponse.rows ?? []).map((row) => ({
            page: row.dimensionValues?.[0]?.value ?? "/",
            views: parseInt(row.metricValues?.[0]?.value ?? "0"),
            users: parseInt(row.metricValues?.[1]?.value ?? "0"),
            engagementRate: `${Math.round(
                parseFloat(row.metricValues?.[2]?.value ?? "0") * 100
            )}%`,
        }));

        // Visites par jour
        const [timeResponse] = await analyticsClient.runReport({
            property: `properties/${propertyId}`,
            dateRanges: [{ startDate: `${days}daysAgo`, endDate: "today" }],
            dimensions: [{ name: "date" }],
            metrics: [{ name: "totalUsers" }],
            orderBys: [{ dimension: { dimensionName: "date" } }],
        });

        const usersByDay = (timeResponse.rows ?? []).map((row) => ({
            date: row.dimensionValues?.[0]?.value ?? "",
            users: parseInt(row.metricValues?.[0]?.value ?? "0"),
        }));

        return {
            totalUsers,
            pageViews,
            sessions,
            avgSessionDuration,
            topPages,
            usersByDay,
        };
    } catch (err) {
        console.error("Erreur GA4:", err);
        return null;
    }
}
