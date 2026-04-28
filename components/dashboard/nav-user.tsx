"use client";

import {
    IconCreditCard,
    IconDotsVertical,
    IconLogout,
    IconNotification,
    IconUserCircle,
} from "@tabler/icons-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";
import { signOut } from "@/auth";

import { useSession } from "next-auth/react";
import { User } from "next-auth";
import { logout } from "@/actions/auth";
import { user } from "@/models/user.schema";

export function NavUser({
    user,
}: {
    user?: {
        name?: string | null;
        email?: string | null;
        urlAvatar?: string | null;
    };
}) {
    const { isMobile } = useSidebar();

    //Skeleton
    if (!user)
        return (
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton
                        size="lg"
                        className="pointer-events-none"
                    >
                        <div className="h-8 w-8 shrink-0 animate-pulse rounded-lg bg-sidebar-accent-foreground/10" />

                        <div className="flex flex-1 flex-col gap-1.5 overflow-hidden">
                            <div className="h-3 w-20 animate-pulse rounded bg-sidebar-accent-foreground/10" />
                            <div className="h-2 w-32 animate-pulse rounded bg-sidebar-accent-foreground/10" />
                        </div>

                        <div className="ml-auto h-4 w-4 animate-pulse rounded bg-sidebar-accent-foreground/10" />
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        );

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                        >
                            <Avatar className="h-8 w-8 rounded-lg grayscale">
                                {user.urlAvatar && (
                                    <AvatarImage
                                        src={user.urlAvatar}
                                        alt={user.name || "Name fallback"}
                                    />
                                )}

                                <AvatarFallback className="rounded-lg">
                                    {user.name?.substring(0, 2).toUpperCase() ||
                                        "CN"}
                                </AvatarFallback>
                            </Avatar>
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-medium">
                                    {user.name}
                                </span>
                                <span className="text-muted-foreground truncate text-xs">
                                    {user.email}
                                </span>
                            </div>
                            <IconDotsVertical className="ml-auto size-4" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                        side={isMobile ? "bottom" : "right"}
                        align="end"
                        sideOffset={4}
                    >
                        <DropdownMenuLabel className="p-0 font-normal">
                            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                <Avatar className="h-8 w-8 rounded-lg">
                                    {user.urlAvatar && (
                                        <AvatarImage
                                            src={user.urlAvatar}
                                            alt={user.name || "Name fallback"}
                                        />
                                    )}

                                    <AvatarFallback className="rounded-lg">
                                        {user.name
                                            ?.substring(0, 2)
                                            .toUpperCase() || "CN"}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-medium">
                                        {user.name}
                                    </span>
                                    <span className="text-muted-foreground truncate text-xs">
                                        {user.email}
                                    </span>
                                </div>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuItem>
                                <IconUserCircle />
                                Mon compte
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <IconCreditCard />
                                Paiements
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <IconNotification />
                                Notifications
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={async () => await logout()}>
                            <IconLogout />
                            Se déconnecter
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
