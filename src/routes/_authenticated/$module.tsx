import { createFileRoute, notFound } from "@tanstack/react-router";
import { Construction } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/app/PageHeader";
import { findModule } from "@/lib/domain/modules";

export const Route = createFileRoute("/_authenticated/$module")({
  loader: ({ params }) => {
    const m = findModule(params.module);
    if (!m) throw notFound();
    return { slug: m.slug, label: m.label, summary: m.summary };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.label} — DairyFlow Kenya` : "DairyFlow Kenya";
    const description = loaderData?.summary ?? "Dairy management module.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: ModulePage,
  notFoundComponent: () => (
    <PageHeader title="Module not found" description="This module does not exist." />
  ),
  errorComponent: () => <PageHeader title="Something went wrong" description="Please try again." />,
});

function ModulePage() {
  const { slug } = Route.useLoaderData();
  const m = findModule(slug);
  if (!m) return null;
  return (
    <>
      <PageHeader title={m.label} description={m.summary} />
      <Card>
        <CardHeader className="flex-row items-center gap-3 space-y-0">
          <span className="grid size-10 place-items-center rounded-lg bg-secondary text-secondary-foreground">
            <Construction className="size-5" aria-hidden />
          </span>
          <div>
            <CardTitle className="text-lg">Planned — phase {m.phase}</CardTitle>
            <p className="text-sm text-muted-foreground">
              In development — not connected. No transactions can be recorded yet.
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <h2 className="mb-2 text-sm font-semibold">Planned scope</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {m.scope.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </>
  );
}