import { describe, expect, it } from "vitest";
import { canHardDeleteOutlet, sanitizeOutletAssignment } from "@/lib/domain/rules";
import type { Outlet } from "@/lib/domain/types";

const outlet = (id: string, over: Partial<Outlet> = {}): Outlet => ({
  id, name: id, location: "", activity: "milk_bar", status: "active", transactionCount: 0, ...over,
});

describe("outlet rules", () => {
  it("blocks hard delete of an outlet with transaction history", () => {
    expect(canHardDeleteOutlet(outlet("a", { transactionCount: 3 }))).toBe(false);
    expect(canHardDeleteOutlet(outlet("b"))).toBe(true);
  });
  it("only assigns users to non-archived outlets of their own business", () => {
    const mine = [outlet("a"), outlet("b", { status: "archived" })];
    expect(sanitizeOutletAssignment(["a", "b", "other-tenant"], mine)).toEqual(["a"]);
  });
});