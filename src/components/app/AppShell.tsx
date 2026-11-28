import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, Milk } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { CORE_NAV, MODULES, type NavItem } from "@/lib/domain/modules";
import { useTenant } from "@/lib/tenant-context";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const GROUPS = ["Home", "Operations", "Finance", "Insights", "Administration"] as const;

type Entry =
  | NavItem
  | { to: "/$module"; slug: string; label: string; icon: NavItem["icon"]; group: NavItem["group"] };

function allNav(): Entry[] {
  return [
    ...CORE_NAV,
    ...MODULES.map((m) => ({
      to: "/$module" as const,
      slug: m.slug,
      label: m.label,
      icon: m.icon,
      group: m.group,
    })),
  ];
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const items = allNav();
  return (
    <nav aria-label="Main" className="flex flex-col gap-5 px-3 py-4">
      {GROUPS.map((g) => (
        <div key={g}>
          {g !== "Home" && (
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/60">
              {g}
            </p>
          )}
          <ul className="flex flex-col gap-0.5">
            {items
              .filter((i) => i.group === g)
              .map((i) => (
                <li key={"slug" in i ? i.slug : i.to}>
                  <Link
                    {...("slug" in i
                      ? { to: "/$module" as const, params: { module: i.slug } }
                      : { to: i.to })}
                    onClick={onNavigate}
                    activeOptions={{ exact: true }}
                    className="flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-sidebar-foreground/85 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[status=active]:bg-sidebar-primary data-[status=active]:text-sidebar-primary-foreground"
                  >
                    <i.icon className="size-4 shrink-0" aria-hidden />
                    <span className="truncate">{i.label}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2 px-6 py-5 text-sidebar-foreground">
      <span className="grid size-9 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
        <Milk className="size-5" aria-hidden />
      </span>
      <span className="leading-tight">
        <span className="block text-base font-bold">DairyFlow Kenya</span>
        <span className="block text-[11px] text-sidebar-foreground/60">Dairy Management</span>
      </span>
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { business, memberships, membership, selectBusiness } = useTenant();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Sign out failed. Try again.");
      return;
    }
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen overflow-y-auto bg-sidebar lg:block">
        <Brand />
        <NavList />
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b bg-background/90 px-4 py-3 backdrop-blur-sm sm:px-6">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-72 overflow-y-auto border-sidebar-border bg-sidebar p-0"
            >
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <Brand />
              <NavList onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {business?.name ?? "No business set up yet"}
            </p>
            <p className="truncate text-xs text-muted-foreground">KES · Africa/Nairobi</p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {memberships.length > 1 && (
              <Select value={membership?.business_id ?? ""} onValueChange={selectBusiness}>
                <SelectTrigger aria-label="Switch business" className="w-32">
                  <SelectValue placeholder="Business" />
                </SelectTrigger>
                <SelectContent>
                  {memberships.map((m, i) => (
                    <SelectItem key={m.business_id} value={m.business_id}>
                      {m.business_id === business?.id ? business.name : `Business ${i + 1}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Button variant="outline" size="sm" onClick={() => void signOut()}>
              Sign out
            </Button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}