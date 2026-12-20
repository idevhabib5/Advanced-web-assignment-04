"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Menu,
  PanelLeftClose,
  PanelLeft,
  TableProperties,
  UserRound,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import ThemeToggle from "@/components/shell/ThemeToggle";

const NAV = [
  { href: "/courses", label: "Catalogue", icon: BookOpen },
  { href: "/profile", label: "Profile", icon: UserRound },
  { href: "/state", label: "State table", icon: TableProperties },
] as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = path === href || path.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            }`}
          >
            <Icon
              className={`size-4 shrink-0 ${active ? "opacity-100" : "opacity-70 group-hover:opacity-100"}`}
              aria-hidden="true"
            />
            <span className="font-medium">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function BrandMark() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <GraduationCap className="size-5" aria-hidden="true" />
      </span>
      <div className="leading-tight">
        <p className="text-sm font-semibold tracking-tight">CUI Registration</p>
        <p className="text-[11px] text-muted-foreground">Course Registration System</p>
      </div>
    </div>
  );
}

/**
 * Single client boundary for the shell.
 * Pages inside stay Server Components; only UI state (sidebar / sheet) lives here.
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-border/80 bg-card/80 backdrop-blur-md">
        <div className="flex h-16 items-center gap-3 px-4 md:px-5">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background hover:bg-muted md:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-4" aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetHeader className="border-b border-border px-4 py-4 text-left">
                <SheetTitle className="sr-only">CRS navigation</SheetTitle>
                <BrandMark />
              </SheetHeader>
              <div className="p-3">
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Navigate
                </p>
                <NavLinks onNavigate={() => setMobileOpen(false)} />
              </div>
            </SheetContent>
          </Sheet>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="hidden md:inline-flex"
            onClick={() => setCollapsed((c) => !c)}
            aria-expanded={!collapsed}
            aria-controls="sidebar"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeft className="size-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="size-4" aria-hidden="true" />
            )}
          </Button>

          <BrandMark />

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground sm:inline">
              Lab 11 · CRS Web
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-4rem)]">
        {!collapsed && (
          <aside
            id="sidebar"
            className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 border-r border-border/80 bg-sidebar/80 p-4 backdrop-blur-sm md:block"
          >
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Navigate
            </p>
            <NavLinks />
            <div className="mt-8 rounded-xl border border-sidebar-border bg-card p-3 text-xs text-muted-foreground">
              <p className="font-medium text-foreground">Tip</p>
              <p className="mt-1 leading-relaxed">
                Department filters live in the URL so they survive reload and share.
              </p>
            </div>
          </aside>
        )}
        <main id="main" className="flex-1 p-4 md:p-8" tabIndex={-1}>
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
