import { useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/app/PageHeader";
import { errorMessage } from "@/lib/errors";
import { api } from "@/lib/data/tenant";
import { useTenant } from "@/lib/tenant-context";
import { ACTIVITY_CATEGORIES, type ActivityId } from "@/lib/domain/types";

export const Route = createFileRoute("/_authenticated/setup")({
  head: () => ({
    meta: [
      { title: "Business setup — DairyFlow Kenya" },
      {
        name: "description",
        content: "Set up your dairy business profile and activity categories.",
      },
      { property: "og:title", content: "Business setup — DairyFlow Kenya" },
      {
        property: "og:description",
        content: "Set up your dairy business profile and activity categories.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SetupPage,
});

const activityLabel = (id: string) => ACTIVITY_CATEGORIES.find((c) => c.id === id)?.label ?? id;

function SetupPage() {
  const { business, activities, outlets } = useTenant();
  if (business) {
    return (
      <>
        <PageHeader
          title="Business setup"
          description="Your business profile, saved to your account."
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{business.name}</CardTitle>
              <CardDescription>
                Currency {business.base_currency} · {business.timezone}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm">
              <p>
                <span className="text-muted-foreground">County:</span> {business.county || "—"}
              </p>
              <p>
                <span className="text-muted-foreground">Phone:</span> {business.phone || "—"}
              </p>
              <p>
                <span className="text-muted-foreground">KRA PIN:</span> {business.kra_pin || "—"}
              </p>
              <p>
                <span className="text-muted-foreground">Outlets:</span> {outlets.length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Business activities</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2 sm:grid-cols-2 text-sm">
                {activities.map((a) => (
                  <li key={a.activity} className="rounded-md border p-3">
                    {activityLabel(a.activity)}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }
  return <CreateBusiness />;
}

function CreateBusiness() {
  const { refresh, selectBusiness } = useTenant();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    initialOutletName: "",
    kraPin: "",
    county: "",
    phone: "",
  });
  const [activities, setActivities] = useState<ActivityId[]>([]);
  const [busy, setBusy] = useState(false);
  const toggle = (id: ActivityId) =>
    setActivities((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Business name is required");
      return;
    }
    if (!form.initialOutletName.trim()) {
      toast.error("First outlet name is required");
      return;
    }
    if (activities.length === 0) {
      toast.error("Choose at least one business activity");
      return;
    }
    setBusy(true);
    try {
      const id = await api.createBusiness({ ...form, activities });
      await refresh();
      selectBusiness(id);
      toast.success("Business created");
      void navigate({ to: "/outlets" });
    } catch (failure) {
      toast.error(errorMessage(failure, "Business could not be created. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Business setup"
        description="Step 1 of 3 — tell us about your dairy business."
      />
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Business profile</CardTitle>
            <CardDescription>
              Currency is KES and timezone is Africa/Nairobi by default.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {(
              [
                ["name", "Business name", "e.g. Kiambu Fresh Dairy"],
                ["initialOutletName", "First outlet name", "e.g. Kiambu Town Milk Bar"],
                ["kraPin", "KRA PIN (optional)", "e.g. P051234567X"],
                ["county", "County (optional)", "e.g. Nakuru"],
                ["phone", "Phone (optional)", "e.g. 0712 345 678"],
              ] as const
            ).map(([key, label, ph]) => (
              <div key={key} className="grid gap-1.5">
                <Label htmlFor={key}>{label}</Label>
                <Input
                  id={key}
                  className="h-11"
                  placeholder={ph}
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                />
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Business activities</CardTitle>
            <CardDescription>
              Select everything you do. This decides which modules are switched on.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <fieldset className="grid gap-2 sm:grid-cols-2">
              <legend className="sr-only">Business activities</legend>
              {ACTIVITY_CATEGORIES.map((c) => (
                <label
                  key={c.id}
                  htmlFor={`act-${c.id}`}
                  className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border p-3 text-sm has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-secondary"
                >
                  <Checkbox
                    id={`act-${c.id}`}
                    checked={activities.includes(c.id)}
                    onCheckedChange={() => toggle(c.id)}
                  />
                  {c.label}
                </label>
              ))}
            </fieldset>
          </CardContent>
        </Card>
        <div className="lg:col-span-2 flex justify-end">
          <Button type="submit" size="lg" disabled={busy}>
            {busy ? "Creating…" : "Create business and continue"}
          </Button>
        </div>
      </form>
    </>
  );
}