"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  CalendarBlank,
  Scales,
  Gear,
} from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";
import { iconSize } from "@/components/ui/icon";

const links = [
  { href: "/home", label: "Início", icon: House },
  { href: "/calendar", label: "Calendário", icon: CalendarBlank },
  { href: "/weight", label: "Peso", icon: Scales },
  { href: "/settings", label: "Ajustes", icon: Gear },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegação principal"
      className="safe-area-bottom z-50 border-t border-border bg-card/90 backdrop-blur-md supports-[backdrop-filter]:bg-card/80"
    >
      <ul className="flex min-h-16 items-stretch justify-around px-1 pt-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href || (href !== "/home" && pathname.startsWith(href));
          return (
            <li key={href} className="flex min-w-0 flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon
                  size={iconSize.nav}
                  weight={active ? "fill" : "regular"}
                  aria-hidden
                  className="shrink-0"
                />
                <span className="truncate">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
