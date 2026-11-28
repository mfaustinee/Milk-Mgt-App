import type { Database, Tables } from "@/integrations/supabase/types";
import type { ActivityId } from "./types";

export interface BusinessInput {
  name: string;
  activities: ActivityId[];
  initialOutletName: string;
  county: string;
  phone: string;
  kraPin: string;
}
export function businessArgs(
  input: BusinessInput,
): Database["public"]["Functions"]["create_business"]["Args"] {
  if (!input.name.trim()) throw new Error("Business name is required");
  if (!input.activities.length) throw new Error("Choose at least one business activity");
  if (!input.initialOutletName.trim()) throw new Error("Initial outlet name is required");
  return {
    p_name: input.name.trim(),
    p_activities: [...new Set(input.activities)],
    p_initial_outlet_name: input.initialOutletName.trim(),
    ...(input.county.trim() ? { p_county: input.county.trim() } : {}),
    ...(input.phone.trim() ? { p_phone: input.phone.trim() } : {}),
    ...(input.kraPin.trim() ? { p_kra_pin: input.kraPin.trim() } : {}),
  };
}
export function validMembership(
  memberships: Tables<"memberships">[],
  userId: string,
  businessId: string | null,
) {
  return (
    memberships.find(
      (m) => m.user_id === userId && m.status === "active" && m.business_id === businessId,
    ) ?? null
  );
}
export function tenantDestination(memberships: Tables<"memberships">[], userId: string) {
  const active = memberships.filter((m) => m.user_id === userId && m.status === "active");
  return active.length === 0 ? "onboarding" : active.length === 1 ? "business" : "selection";
}
export function sessionDestination(user: { id: string } | null) {
  return user ? "application" : "signin";
}
export function profileFields(fullName: string, phone: string) {
  if (!fullName.trim()) throw new Error("Full name is required");
  return { full_name: fullName.trim(), phone: phone.trim() || null };
}
export type OutletInput = Pick<
  Tables<"outlets">,
  "name" | "code" | "county" | "physical_address" | "status"
>;
export function outletFields(input: OutletInput): OutletInput {
  if (!input.name.trim()) throw new Error("Outlet name is required");
  return {
    name: input.name.trim(),
    code: input.code?.trim() || null,
    county: input.county?.trim() || null,
    physical_address: input.physical_address?.trim() || null,
    status: input.status,
  };
}