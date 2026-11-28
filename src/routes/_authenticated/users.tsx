import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DemoNotice, PageHeader } from "@/components/app/PageHeader";
import { DemoStoreProvider, newId, useDemoStore } from "@/lib/demo-store";
import { sanitizeOutletAssignment } from "@/lib/domain/rules";
import { ROLE_LABELS, TENANT_ROLES, type Role } from "@/lib/domain/types";

export const Route = createFileRoute("/_authenticated/users")({
  head: () => ({
    meta: [
      { title: "Users & Roles — DairyFlow Kenya" },
      {
        name: "description",
        content: "Invite staff, assign roles and give access to specific outlets.",
      },
      { property: "og:title", content: "Users & Roles — DairyFlow Kenya" },
      {
        property: "og:description",
        content: "Invite staff, assign roles and give access to specific outlets.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <DemoStoreProvider>
      <UsersPage />
    </DemoStoreProvider>
  ),
});

const ROLE_HELP: Record<Role, string> = {
  platform_admin: "Runs the platform. Not assignable by a business.",
  business_admin: "Full control of this business, its outlets and users.",
  outlet_operator: "Records reception, sales and petty cash at assigned outlets.",
  accountant: "Reviews, approves and reverses financial entries.",
  manager_viewer: "Read-only dashboards and reports.",
};

function UsersPage() {
  const { users, outlets, upsertUser, removeUser } = useDemoStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<Role>("outlet_operator");
  const [assigned, setAssigned] = useState<string[]>([]);
  const usable = outlets.filter((o) => o.status !== "archived");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }
    const outletIds = role === "business_admin" ? [] : sanitizeOutletAssignment(assigned, outlets);
    if (role !== "business_admin" && outletIds.length === 0) {
      toast.error("Assign at least one outlet");
      return;
    }
    upsertUser({ id: newId(), name: name.trim(), phone: phone.trim(), role, outletIds });
    setName("");
    setPhone("");
    setAssigned([]);
    toast.success("User added (demo — no invite sent)");
  };

  return (
    <>
      <PageHeader
        title="Users & Roles"
        description="Step 3 of 3 — people who work in this business and the outlets they can access."
      />
      <DemoNotice />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Add a user</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="u-name">Full name</Label>
                <Input
                  id="u-name"
                  className="h-11"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="u-phone">Phone</Label>
                <Input
                  id="u-phone"
                  className="h-11"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="07XX XXX XXX"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="u-role">Role</Label>
                <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                  <SelectTrigger id="u-role" className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TENANT_ROLES.map((r) => (
                      <SelectItem key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">{ROLE_HELP[role]}</p>
              </div>
              {role !== "business_admin" && (
                <fieldset className="grid gap-2">
                  <legend className="mb-1 text-sm font-medium">Outlet access</legend>
                  {usable.length === 0 && (
                    <p className="text-sm text-muted-foreground">Add an outlet first.</p>
                  )}
                  {usable.map((o) => (
                    <label
                      key={o.id}
                      htmlFor={`uo-${o.id}`}
                      className="flex min-h-11 items-center gap-3 rounded-md border p-3 text-sm"
                    >
                      <Checkbox
                        id={`uo-${o.id}`}
                        checked={assigned.includes(o.id)}
                        onCheckedChange={() =>
                          setAssigned((a) =>
                            a.includes(o.id) ? a.filter((x) => x !== o.id) : [...a, o.id],
                          )
                        }
                      />
                      {o.name}
                    </label>
                  ))}
                </fieldset>
              )}
              <Button type="submit" size="lg">
                <Plus className="size-4" /> Add user
              </Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Team ({users.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {users.length === 0 ? (
              <p className="text-sm text-muted-foreground">No users yet.</p>
            ) : (
              <ul className="divide-y">
                {users.map((u) => (
                  <li
                    key={u.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{u.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {u.role === "business_admin"
                          ? "All outlets"
                          : u.outletIds
                              .map((id) => outlets.find((o) => o.id === id)?.name)
                              .filter(Boolean)
                              .join(", ")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{ROLE_LABELS[u.role]}</Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${u.name}`}
                        onClick={() => removeUser(u.id)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}