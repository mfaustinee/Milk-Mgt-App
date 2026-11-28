// LOCAL DEMO STATE ONLY. Lives in this browser's localStorage; not shared between devices,
// not tenant-isolated, and not the system of record. Replaced by Supabase once connected.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { AppUser, Business, Outlet } from "./domain/types";

interface DemoState {
  business: Business | null;
  outlets: Outlet[];
  users: AppUser[];
}

const EMPTY: DemoState = { business: null, outlets: [], users: [] };
const KEY = "dairy-demo-state-v1";

interface Ctx extends DemoState {
  hydrated: boolean;
  saveBusiness: (b: Business) => void;
  upsertOutlet: (o: Outlet) => void;
  removeOutlet: (id: string) => void;
  upsertUser: (u: AppUser) => void;
  removeUser: (id: string) => void;
  reset: () => void;
}

const DemoCtx = createContext<Ctx | null>(null);

export function newId(): string {
  return crypto.randomUUID();
}

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(EMPTY);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...EMPTY, ...(JSON.parse(raw) as Partial<DemoState>) });
    } catch {
      /* ignore corrupt demo state */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const value: Ctx = {
    ...state,
    hydrated,
    saveBusiness: (business) => setState((s) => ({ ...s, business })),
    upsertOutlet: (o) =>
      setState((s) => ({
        ...s,
        outlets: s.outlets.some((x) => x.id === o.id)
          ? s.outlets.map((x) => (x.id === o.id ? o : x))
          : [...s.outlets, o],
      })),
    removeOutlet: (id) =>
      setState((s) => ({ ...s, outlets: s.outlets.filter((o) => o.id !== id) })),
    upsertUser: (u) =>
      setState((s) => ({
        ...s,
        users: s.users.some((x) => x.id === u.id)
          ? s.users.map((x) => (x.id === u.id ? u : x))
          : [...s.users, u],
      })),
    removeUser: (id) => setState((s) => ({ ...s, users: s.users.filter((u) => u.id !== id) })),
    reset: () => setState(EMPTY),
  };

  return <DemoCtx.Provider value={value}>{children}</DemoCtx.Provider>;
}

export function useDemoStore(): Ctx {
  const ctx = useContext(DemoCtx);
  if (!ctx) throw new Error("useDemoStore must be used inside DemoStoreProvider");
  return ctx;
}