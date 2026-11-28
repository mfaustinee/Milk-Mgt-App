import { describe, expect, it } from "vitest";
import { businessArgs, outletFields, validMembership } from "@/lib/domain/tenant";
import type { Tables } from "@/integrations/supabase/types";

const m = (over: Partial<Tables<"memberships">>): Tables<"memberships"> => ({ id: "m", business_id: "b1", user_id: "u1", role: "business_admin", status: "active", created_at: "", updated_at: "", ...over });

describe("tenant rules", () => {
  it("maps create_business arguments and omits blank optional fields", () => {
    expect(businessArgs({ name: " Dairy ", activities: ["milk_bar", "milk_bar"], initialOutletName: " Main ", county: "", phone: " 0712 ", kraPin: "" })).toEqual({ p_name: "Dairy", p_activities: ["milk_bar"], p_initial_outlet_name: "Main", p_phone: "0712" });
  });
  it("requires an initial outlet name", () => {
    expect(() => businessArgs({ name: "D", activities: ["milk_bar"], initialOutletName: " ", county: "", phone: "", kraPin: "" })).toThrow();
  });
  it("rejects selecting a business outside the user's active memberships", () => {
    const list = [m({}), m({ business_id: "b2", status: "suspended" })];
    expect(validMembership(list, "u1", "b1")).not.toBeNull();
    expect(validMembership(list, "u1", "b2")).toBeNull();
    expect(validMembership(list, "u1", "b3")).toBeNull();
    expect(validMembership(list, "u2", "b1")).toBeNull();
  });
  it("requires an outlet name", () => {
    expect(() => outletFields({ name: "", code: null, county: null, physical_address: null, status: "active" })).toThrow();
  });
});