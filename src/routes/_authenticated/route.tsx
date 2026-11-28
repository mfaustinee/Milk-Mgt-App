import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { TenantProvider } from "@/lib/tenant-context";
import { AppShell } from "@/components/app/AppShell";

// Supabase integration gate: localStorage sessions cannot be read during SSR.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
  },
  component: () => (
    <TenantProvider>
      <AppShell>
        <Outlet />
      </AppShell>
    </TenantProvider>
  ),
});