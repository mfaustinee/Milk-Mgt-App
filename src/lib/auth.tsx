import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

const AuthContext = createContext<{ user: User | null; ready: boolean }>({
  user: null,
  ready: false,
});
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const identity = useRef<string | null>(null);
  const queryClient = useQueryClient();
  const router = useRouter();
  useEffect(() => {
    let alive = true;
    let revision = 0;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED", "PASSWORD_RECOVERY"].includes(event)) return;
      revision += 1;
      const next = session?.user ?? null;
      if (identity.current !== next?.id) queryClient.clear();
      identity.current = next?.id ?? null;
      setUser(next);
      setReady(true);
      if (event === "SIGNED_OUT") {
        void queryClient.cancelQueries();
        queryClient.clear();
      } else void queryClient.invalidateQueries();
      void router.invalidate();
    });
    const initialRevision = revision;
    void supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!alive || initialRevision !== revision) return;
        identity.current = data.user?.id ?? null;
        setUser(data.user);
        setReady(true);
      })
      .catch(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, [queryClient, router]);
  return <AuthContext.Provider value={{ user, ready }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  return useContext(AuthContext);
}