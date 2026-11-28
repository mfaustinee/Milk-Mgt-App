import { createContext, useContext, useState, type ReactNode, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate, useLocation } from "@tanstack/react-router";
import type { Tables } from "@/integrations/supabase/types";
import { api } from "./data/tenant";
import { errorMessage } from "./errors";
import { validMembership, profileFields } from "./domain/tenant";
import { useAuth } from "./auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface TenantState {
  userId: string;
  profile: Tables<"profiles">;
  memberships: Tables<"memberships">[];
  membership: Tables<"memberships"> | null;
  business: Tables<"businesses"> | null;
  activities: Tables<"business_activities">[];
  outlets: Tables<"outlets">[];
  selectBusiness: (id: string) => void;
  refresh: () => Promise<void>;
}
const TenantContext = createContext<TenantState | null>(null);
export function useTenant() {
  const value = useContext(TenantContext);
  if (!value) throw new Error("Tenant context unavailable");
  return value;
}
export function TenantProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const path = useLocation({ select: (l) => l.pathname });
  const [selection, setSelection] = useState<{ userId: string; businessId: string } | null>(null);
  const userId = user?.id ?? "";
  const identity = useQuery({
    queryKey: ["identity", userId],
    queryFn: () => api.identity(userId),
    enabled: !!user,
    retry: false,
  });
  const memberships = identity.data?.memberships ?? [];
  const chosen =
    selection?.userId === userId
      ? validMembership(memberships, userId, selection.businessId)
      : null;
  const membership =
    chosen ??
    (memberships.length === 1
      ? validMembership(memberships, userId, memberships[0]?.business_id ?? null)
      : null);
  const businessId = membership?.business_id ?? "";
  const details = useQuery({
    queryKey: ["business", userId, businessId],
    queryFn: () => api.business(userId, businessId),
    enabled: !!membership,
    retry: false,
  });
  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["identity", userId] });
    await queryClient.invalidateQueries({ queryKey: ["business", userId] });
  };
  if (!user || identity.isPending) return <Status text="Loading your account…" />;
  if (identity.error)
    return (
      <Status text="Your account could not be loaded." retry={() => void identity.refetch()} />
    );
  const profile = identity.data?.profile;
  if (!profile?.full_name?.trim()) return <CompleteProfile userId={userId} onSaved={refresh} />;
  if (!memberships.length && path !== "/setup") return <Navigate to="/setup" replace />;
  if (memberships.length > 1 && !membership && path !== "/setup")
    return (
      <BusinessPicker
        memberships={memberships}
        onSelect={(id) => setSelection({ userId, businessId: id })}
      />
    );
  if (membership && details.isPending) return <Status text="Loading your business…" />;
  if (details.error)
    return (
      <Status
        text="Your business could not be loaded. Your access may have changed."
        retry={() => {
          void identity.refetch();
          void details.refetch();
        }}
      />
    );
  return (
    <TenantContext.Provider
      value={{
        userId,
        profile,
        memberships,
        membership,
        business: details.data?.business ?? null,
        activities: details.data?.activities ?? [],
        outlets: details.data?.outlets ?? [],
        selectBusiness: (id) => {
          if (!validMembership(memberships, userId, id)) return;
          setSelection({ userId, businessId: id });
        },
        refresh,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
}
function Status({ text, retry }: { text: string; retry?: () => void }) {
  return (
    <div className="min-h-screen bg-background p-8 text-foreground">
      <p role="status">{text}</p>
      {retry && (
        <Button className="mt-4" onClick={retry}>
          Try again
        </Button>
      )}
    </div>
  );
}
function BusinessPicker({
  memberships,
  onSelect,
}: {
  memberships: Tables<"memberships">[];
  onSelect: (id: string) => void;
}) {
  const names = useQuery({
    queryKey: ["business-names", memberships.map((m) => m.business_id)],
    queryFn: () => api.businessNames(memberships.map((m) => m.business_id)),
    retry: false,
  });
  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-2xl font-bold">Choose your business</h1>
      {names.isPending ? (
        <p className="mt-4">Loading businesses…</p>
      ) : names.error ? (
        <Button className="mt-4" onClick={() => void names.refetch()}>
          Retry loading businesses
        </Button>
      ) : (
        <div className="mt-6 grid gap-3">
          {names.data?.map((b) => (
            <Button key={b.id} variant="outline" onClick={() => onSelect(b.id)}>
              {b.name}
            </Button>
          ))}
        </div>
      )}
    </main>
  );
}
function CompleteProfile({ userId, onSaved }: { userId: string; onSaved: () => Promise<void> }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const fields = profileFields(name, phone);
      await api.saveProfile(userId, fields);
      await onSaved();
    } catch (failure) {
      setError(errorMessage(failure, "Profile could not be saved. Check your details and try again."));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-2xl font-bold">Complete your profile</h1>
      <form onSubmit={submit} className="mt-6 grid gap-4">
        <Label htmlFor="profile-name">Full name</Label>
        <Input id="profile-name" required value={name} onChange={(e) => setName(e.target.value)} />
        <Label htmlFor="profile-phone">Phone (optional)</Label>
        <Input
          id="profile-phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button disabled={busy}>{busy ? "Saving…" : "Save profile"}</Button>
      </form>
    </main>
  );
}