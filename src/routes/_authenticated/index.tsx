import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/app/PageHeader";
import { useTenant } from "@/lib/tenant-context";
import { MODULES } from "@/lib/domain/modules";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "Dashboard — DairyFlow Kenya" },
      {
        name: "description",
        content: "Daily overview of milk, stock, sales and cash across your dairy outlets.",
      },
      { property: "og:title", content: "Dashboard — DairyFlow Kenya" },
      {
        property: "og:description",
        content: "Daily overview of milk, stock, sales and cash across your dairy outlets.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { business, outlets } = useTenant();
  const active = outlets.filter((o) => o.status === "active").length;
  const steps = [
    { done: !!business, label: "Business profile & activities", to: "/setup" },
    { done: outlets.length > 0, label: "Create at least one outlet", to: "/outlets" },
    { done: false, label: "Invite users and assign roles", to: "/users" },
  ];
  const kpis = [
    { label: "Milk received today", value: "—", unit: "L" },
    { label: "Sales today", value: "—", unit: "KES" },
    { label: "Active outlets", value: String(active), unit: "" },
    { label: "Petty cash on hand", value: "—", unit: "KES" },
  ];

  return (
    <>
      <PageHeader
        title={business ? `Habari, ${business.name}` : "Welcome"}
        description="Today's operations at a glance. Figures appear once milk reception and sales are live."
      />
      <section aria-label="Key figures" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label}>
            <CardContent className="p-4">
              <p className="text-xs font-medium text-muted-foreground">{k.label}</p>
              <p className="mt-2 text-2xl font-bold tabular-nums">
                {k.value}{" "}
                <span className="text-sm font-medium text-muted-foreground">{k.unit}</span>
              </p>
            </CardContent>
          </Card>
        ))}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Getting started</CardTitle>
            <CardDescription>Set up your business before recording operations.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {steps.map((s) => (
              <Link
                key={s.to}
                to={s.to}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-md border p-3 text-sm hover:bg-muted"
              >
                {s.done ? (
                  <CheckCircle2 className="size-5 text-primary" aria-label="Done" />
                ) : (
                  <Circle className="size-5 text-muted-foreground" aria-label="To do" />
                )}
                <span className="min-w-0 truncate font-medium">{s.label}</span>
                <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
              </Link>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Modules</CardTitle>
            <CardDescription>
              Operational modules are in development and not yet connected.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            {MODULES.map((m) => (
              <Button key={m.slug} asChild variant="outline" className="h-auto justify-start py-3">
                <Link to="/$module" params={{ module: m.slug }}>
                  <m.icon className="size-4" aria-hidden />
                  <span className="truncate">{m.label}</span>
                  <span className="ml-auto text-xs text-muted-foreground">Phase {m.phase}</span>
                </Link>
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}