"use client";

import { Input } from "@/components/ui/input";
import { Loader2, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import { useDebouncedCallback } from "use-debounce";

export function SearchBar({ menu, sub }: { menu: string; sub: string }) {
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { replace } = useRouter();
    const [isPending, startTransition] = useTransition();

    const handleSearch = useDebouncedCallback((term) => {
        const params = new URLSearchParams(searchParams);
        if (term) {
            params.set("searchText", term);
        } else {
            params.delete("searchText");
        }

        // startTransition permet de garder l'input réactif pendant que Next.js charge les données
        startTransition(() => {
            replace(`${pathname}?${params.toString()}`, { scroll: false });
        });
    }, 300);

    return (
        <div className="relative w-full max-w-sm">
            <div className="absolute left-3 top-1/2 -translate-y-1/2">
                {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin " />
                ) : (
                    <Search className="h-4 w-4 text-muted-foreground" />
                )}
            </div>
            <Input
                key={`${menu}-${sub}`}
                type="search"
                placeholder="Rechercher un élément..."
                className="pl-10"
                defaultValue={searchParams.get("searchText")?.toString() || ""}
                onChange={(e) => handleSearch(e.target.value)}
            />
        </div>
    );
}
