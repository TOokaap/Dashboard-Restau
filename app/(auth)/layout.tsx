export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-between bg-muted/40 p-4">
            <div className="mb-8 flex flex-col items-center gap-2">
                <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                    B
                </div>
                <span className="text-xl font-semibold tracking-tight">
                    Barista Admin
                </span>
            </div>

            <main className="w-full max-w-[400px]">{children}</main>

            {/* Petit footer discret */}
            <footer className="mt-8 text-sm text-muted-foreground">
                © {new Date().getFullYear()} Mon nom de service
            </footer>
        </div>
    );
}
