"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { BellIcon, Moon, Sun } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { AppBreadcrumbs } from "./app-breadcrumbs";
import { CustomSidebarTrigger } from "./custom-sidebar-trigger";
import { navLinks } from "./app-shared";
import { NavUser } from "./nav-user";
import { useTheme } from "next-themes";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function AppHeader() {
  const isClient = useIsClient();
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  const isDark = resolvedTheme === "dark";

  const activeItem = navLinks.find(
    (item) => item.path === pathname || item.isActive
  );

  return (
    <header
      className={cn(
        // 【关键修改：打造悬浮岛 (Floating Island)】
        // 1. z-10 保证层级在最上
        // 2. mt-4 顶部留白，mx-4 md:mx-6 左右侧留白，让它不贴边
        // 3. rounded-xl 全圆角
        // 4. border shadow-sm 增加立体悬浮感
        "z-10 flex h-14 shrink-0 items-center justify-between gap-2",
        "mt-4 mx-4 md:mx-6 rounded-xl border bg-background/95 px-4 shadow-sm backdrop-blur md:px-6 transition-all ease-linear"
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="-ml-1 flex items-center">
          <CustomSidebarTrigger />
        </div>
        <Separator
          className="mr-2 h-4 data-[orientation=vertical]:self-center"
          orientation="vertical"
        />
        <AppBreadcrumbs page={activeItem} />
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {isClient && (
          <div className="flex items-center gap-2">
            <Sun className="h-4 w-4 text-yellow-500" />
            <Switch
              checked={isDark}
              onCheckedChange={(checked) =>
                setTheme(checked ? "dark" : "light")
              }
              aria-label="Toggle dark mode"
            />
            <Moon className="h-4 w-4 text-muted-foreground" />
          </div>
        )}

        <Separator
          className="hidden h-4 sm:block data-[orientation=vertical]:self-center"
          orientation="vertical"
        />
        
        <Button aria-label="Notifications" size="icon" variant="ghost" className="text-muted-foreground hover:text-foreground">
          <BellIcon className="h-4 w-4" />
        </Button>
        
        <Separator
          className="h-4 data-[orientation=vertical]:self-center"
          orientation="vertical"
        />
        
        <NavUser />
      </div>
    </header>
  );
}