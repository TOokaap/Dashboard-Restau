import SettingsSidebar from "@/components/dashboard/settings/SettingsSidebar";

export default function SettingsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex gap-6 p-4 md:p-6 h-full min-h-0">
            <SettingsSidebar />
            <div className="flex-1 min-w-0 overflow-y-auto">{children}</div>
        </div>
    );
}
