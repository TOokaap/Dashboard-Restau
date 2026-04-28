import HelpSidebar from "@/components/dashboard/help/HelpSidebar";

export default function HelpLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex gap-6 p-4 md:p-6 h-full min-h-0">
            <HelpSidebar />
            <div className="flex-1 min-w-0 overflow-y-auto">{children}</div>
        </div>
    );
}
