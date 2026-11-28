import type { AppUser, Outlet } from "./types";

/** Outlets with transaction history must be archived, never hard-deleted. */
export function canHardDeleteOutlet(outlet: Outlet): boolean {
  return outlet.transactionCount === 0;
}

/** A user may only be assigned to outlets of their own business. */
export function sanitizeOutletAssignment(requested: string[], businessOutlets: Outlet[]): string[] {
  const allowed = new Set(businessOutlets.filter((o) => o.status !== "archived").map((o) => o.id));
  return [...new Set(requested)].filter((id) => allowed.has(id));
}

/** Platform administrators are not assignable from within a tenant. */
export function isAssignableRole(user: Pick<AppUser, "role">): boolean {
  return user.role !== "platform_admin";
}