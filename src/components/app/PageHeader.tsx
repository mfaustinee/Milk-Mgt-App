import type { ReactNode } from "react";
import { FlaskConical } from "lucide-react";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {description && (
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </div>
  );
}

export function DemoNotice() {
  return (
    <div
      role="note"
      className="mb-6 flex items-start gap-3 rounded-lg border border-accent bg-warning p-3 text-sm text-warning-foreground"
    >
      <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>
        <strong>Local demo data.</strong> Anything entered here is saved only in this browser, is
        not shared with other devices or users, and will not be migrated. Real data will live in the
        business's database once it is connected.
      </p>
    </div>
  );
}