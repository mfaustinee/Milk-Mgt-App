import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Archive, Pencil, Plus, Power } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/app/PageHeader";
import { errorMessage } from "@/lib/errors";
import { api } from "@/lib/data/tenant";
import { useTenant } from "@/lib/tenant-context";
import type { Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/outlets")({
  head: () => ({
    meta: [
      { title: "Outlets — DairyFlow Kenya" },
      {
        name: "description",
        content: "Manage your dairy business's outlets, collection centres and branches.",
      },
      { property: "og:title", content: "Outlets — DairyFlow Kenya" },
      {
        property: "og:description",
        content: "Manage your dairy business's outlets, collection centres and branches.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OutletsPage,
});

type OutletRow = Tables<"outlets">;
const statusVariant = { active: "default", inactive: "secondary", archived: "outline" } as const;

function OutletsPage() {
  const { business, membership, outlets, userId, refresh } = useTenant();
  const [editing, setEditing] = useState<OutletRow | null>(null);
  const [open, setOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const isAdmin = membership?.role === "business_admin";

  if (!business) {
    return (
      <>
        <PageHeader title="Outlets" description="Create your business first." />
        <Card>
          <CardContent className="p-8 text-center text-sm">
            No business yet.{" "}
            <Link to="/setup" className="font-semibold text-primary underline">
              Set up your business
            </Link>
          </CardContent>
        </Card>
      </>
    );
  }

  const setStatus = async (o: OutletRow, status: OutletRow["status"]) => {
    setBusyId(o.id);
    try {
      await api.setOutletStatus(userId, business.id, o.id, status);
      await refresh();
      toast.success(status === "archived" ? "Outlet archived" : "Outlet updated");
    } catch (failure) {
      toast.error(errorMessage(failure, "Outlet could not be updated. Your access may have changed."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Outlets"
        description="Each milk bar, collection centre or plant you run. Outlets are archived, never deleted."
        actions={
          isAdmin ? (
            <Button
              size="lg"
              onClick={() => {
                setEditing(null);
                setOpen(true);
              }}
            >
              <Plus className="size-4" /> Add outlet
            </Button>
          ) : undefined
        }
      />
      {outlets.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            No outlets yet.
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {outlets.map((o) => (
            <li key={o.id}>
              <Card className={o.status === "archived" ? "opacity-70" : ""}>
                <CardContent className="grid gap-3 p-4">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">
                        {o.name}
                        {o.code ? ` · ${o.code}` : ""}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {[o.physical_address, o.county].filter(Boolean).join(", ") || "No location"}
                      </p>
                    </div>
                    <Badge variant={statusVariant[o.status]} className="capitalize">
                      {o.status}
                    </Badge>
                  </div>
                  {isAdmin && o.status !== "archived" && (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busyId === o.id}
                        onClick={() => {
                          setEditing(o);
                          setOpen(true);
                        }}
                      >
                        <Pencil className="size-3.5" /> Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busyId === o.id}
                        onClick={() =>
                          void setStatus(o, o.status === "active" ? "inactive" : "active")
                        }
                      >
                        <Power className="size-3.5" />{" "}
                        {o.status === "active" ? "Deactivate" : "Activate"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busyId === o.id}
                        onClick={() => void setStatus(o, "archived")}
                      >
                        <Archive className="size-3.5" /> Archive
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
      {isAdmin && (
        <OutletDialog
          open={open}
          onOpenChange={setOpen}
          outlet={editing}
          onSave={async (input) => {
            await api.saveOutlet(
              userId,
              business.id,
              { ...input, status: editing?.status ?? "active" },
              editing?.id,
            );
            await refresh();
            setOpen(false);
            toast.success("Outlet saved");
          }}
        />
      )}
    </>
  );
}

type FormState = { name: string; code: string; county: string; physical_address: string };

function OutletDialog({
  open,
  onOpenChange,
  outlet,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  outlet: OutletRow | null;
  onSave: (o: FormState) => Promise<void>;
}) {
  const [form, setForm] = useState<FormState>({
    name: "",
    code: "",
    county: "",
    physical_address: "",
  });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open)
      setForm({
        name: outlet?.name ?? "",
        code: outlet?.code ?? "",
        county: outlet?.county ?? "",
        physical_address: outlet?.physical_address ?? "",
      });
  }, [open, outlet]);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Outlet name is required");
      return;
    }
    setBusy(true);
    try {
      await onSave(form);
    } catch (failure) {
      toast.error(errorMessage(failure, "Outlet could not be saved. Your access may have changed."));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{outlet ? "Edit outlet" : "Add outlet"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          {(
            [
              ["name", "Outlet name"],
              ["code", "Code (optional)"],
              ["county", "County (optional)"],
              ["physical_address", "Physical address (optional)"],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="grid gap-1.5">
              <Label htmlFor={`outlet-${key}`}>{label}</Label>
              <Input
                id={`outlet-${key}`}
                className="h-11"
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              />
            </div>
          ))}
          <DialogFooter>
            <Button type="submit" size="lg" disabled={busy}>
              {busy ? "Saving…" : "Save outlet"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}