import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

interface TopPagesProps {
    pages: {
        page: string;
        views: number;
        users: number;
        engagementRate: string;
    }[];
}

export function TopPages({ pages }: TopPagesProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Top pages</CardTitle>
                <CardDescription>28 derniers jours</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Page</TableHead>
                            <TableHead className="text-right">Vues</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {pages.map((item) => (
                            <TableRow key={item.page}>
                                <TableCell className="text-muted-foreground">
                                    {item.page}
                                </TableCell>
                                <TableCell className="text-right font-medium">
                                    {item.views.toLocaleString("fr-FR")}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
