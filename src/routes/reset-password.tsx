import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — DairyFlow Kenya" },
      { name: "description", content: "Set a new DairyFlow Kenya password." },
      { property: "og:title", content: "Reset password — DairyFlow Kenya" },
      { property: "og:description", content: "Recover access to your DairyFlow Kenya account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPassword,
});
function ResetPassword() {
  const { user, ready } = useAuth();
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    setRecovery(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery");
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!user || !recovery) return;
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setBusy(true);
    setError("");
    const { error: failure } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (failure) setError("Password could not be reset. Request a new link and try again.");
    else setDone(true);
  }
  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-2xl font-bold">Reset your password</h1>
      {!ready ? (
        <p className="mt-4">Checking reset link…</p>
      ) : done ? (
        <p className="mt-4" role="status">
          Your password has been updated.
        </p>
      ) : !recovery || !user ? (
        <p className="mt-4" role="alert">
          This reset link is invalid or expired. Request a new link from sign in.
        </p>
      ) : (
        <form className="mt-6 grid gap-4" onSubmit={submit}>
          <Label htmlFor="new-password">New password</Label>
          <Input
            id="new-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Label htmlFor="confirm-password">Confirm password</Label>
          <Input
            id="confirm-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button disabled={busy}>{busy ? "Saving…" : "Update password"}</Button>
        </form>
      )}
      <Button asChild variant="outline" className="mt-6">
        <Link to="/auth">Return to sign in</Link>
      </Button>
    </main>
  );
}