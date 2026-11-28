import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Database, Tables } from "@/integrations/supabase/types";
import {
  businessArgs,
  outletFields,
  validMembership,
  type BusinessInput,
  type OutletInput,
} from "@/lib/domain/tenant";

export function tenantApi(client: SupabaseClient<Database>) {
  async function authorize(userId: string, businessId: string, admin = false) {
    const { data: auth, error: authError } = await client.auth.getUser();
    if (authError || auth.user?.id !== userId) throw new Error("Please sign in again");
    const { data, error } = await client
      .from("memberships")
      .select("*")
      .eq("user_id", userId)
      .eq("business_id", businessId)
      .eq("status", "active");
    if (error) throw error;
    const membership = validMembership(data, userId, businessId);
    if (!membership || (admin && membership.role !== "business_admin"))
      throw new Error("You no longer have permission for this business");
    return membership;
  }
  return {
    async identity(userId: string) {
      // No Supabase abortSignal: React Query discards results for stale query keys, and keys include userId.
      const [profile, memberships] = await Promise.all([
        client.from("profiles").select("*").eq("user_id", userId).maybeSingle(),
        client.from("memberships").select("*").eq("user_id", userId).eq("status", "active"),
      ]);
      if (profile.error) throw profile.error;
      if (memberships.error) throw memberships.error;
      return { profile: profile.data, memberships: memberships.data };
    },
    async business(userId: string, businessId: string) {
      await authorize(userId, businessId);
      const [business, activities, outlets] = await Promise.all([
        client.from("businesses").select("*").eq("id", businessId).single(),
        client.from("business_activities").select("*").eq("business_id", businessId),
        client.from("outlets").select("*").eq("business_id", businessId).order("created_at"),
      ]);
      if (business.error) throw business.error;
      if (activities.error) throw activities.error;
      if (outlets.error) throw outlets.error;
      return { business: business.data, activities: activities.data, outlets: outlets.data };
    },
    async businessNames(businessIds: string[]) {
      const { data, error } = await client
        .from("businesses")
        .select("id,name")
        .in("id", businessIds);
      if (error) throw error;
      return data;
    },
    /** Column grants allow UPDATE only on full_name/phone, so no upsert: update own row, insert if none. */
    async saveProfile(userId: string, fields: { full_name: string; phone: string | null }) {
      const { data: auth, error: authError } = await client.auth.getUser();
      if (authError || auth.user?.id !== userId) throw new Error("Please sign in again");
      const updated = await client.from("profiles").update(fields).eq("user_id", userId).select("user_id");
      if (updated.error) throw updated.error;
      if (updated.data.length) return;
      const { error } = await client.from("profiles").insert({ user_id: userId, ...fields });
      if (error) throw error;
    },
    async createBusiness(input: BusinessInput) {
      const { data, error } = await client.rpc("create_business", businessArgs(input));
      if (error) throw error;
      if (!data) throw new Error("Business creation returned no result");
      return data;
    },
    async saveOutlet(userId: string, businessId: string, input: OutletInput, id?: string) {
      await authorize(userId, businessId, true);
      const fields = outletFields(input);
      const query = id
        ? client.from("outlets").update(fields).eq("business_id", businessId).eq("id", id)
        : client.from("outlets").insert({ ...fields, business_id: businessId });
      const { data, error } = await query.select("*").single();
      if (error) throw error;
      return data;
    },
    async setOutletStatus(
      userId: string,
      businessId: string,
      id: string,
      status: Tables<"outlets">["status"],
    ) {
      await authorize(userId, businessId, true);
      const { data, error } = await client
        .from("outlets")
        .update({ status })
        .eq("business_id", businessId)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
  };
}
export const api = tenantApi(supabase);