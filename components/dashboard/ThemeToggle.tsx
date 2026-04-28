"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);
    if (!mounted) return null;

    const isDark = resolvedTheme === "dark";

    return (
        <button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="relative w-16 h-8 rounded-md transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            style={{
                backgroundColor: isDark
                    ? "oklch(0.274 0.006 286.033)"
                    : "oklch(0.92 0.004 286.32)",
            }}
        >
            {/* Track icons */}
            <Sun
                className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400 transition-opacity duration-300"
                style={{ opacity: isDark ? 0.3 : 1 }}
            />
            <Moon
                className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 transition-opacity duration-300"
                style={{ opacity: isDark ? 1 : 0.3 }}
            />

            {/* Thumb */}
            <span
                className="absolute top-1 w-6 h-6 rounded-md shadow-md transition-all duration-300 flex items-center justify-center"
                style={{
                    left: isDark ? "calc(100% - 1.75rem)" : "0.25rem",
                    backgroundColor: isDark
                        ? "oklch(0.141 0.005 285.823)"
                        : "oklch(1 0 0)",
                }}
            >
                {isDark ? (
                    <Moon className="w-3 h-3 text-blue-400" />
                ) : (
                    <Sun className="w-3 h-3 text-amber-400" />
                )}
            </span>
        </button>
    );
}
