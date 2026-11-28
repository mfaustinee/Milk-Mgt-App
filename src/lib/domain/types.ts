export type Role =
  "platform_admin" | "business_admin" | "outlet_operator" | "accountant" | "manager_viewer";

export const ROLE_LABELS: Record<Role, string> = {
  platform_admin: "Platform Administrator",
  business_admin: "Business Administrator",
  outlet_operator: "Outlet Operator",
  accountant: "Accountant / Reviewer",
  manager_viewer: "Manager / Viewer",
};

/** Roles a business admin may assign (platform admin is never tenant-assignable). */
export const TENANT_ROLES: Role[] = [
  "business_admin",
  "outlet_operator",
  "accountant",
  "manager_viewer",
];

export const ACTIVITY_CATEGORIES = [
  { id: "milk_bar", label: "Milk bar / retailer" },
  { id: "dispenser", label: "Milk dispenser (ATM)" },
  { id: "collection_centre", label: "Collection centre" },
  { id: "cooling_plant", label: "Cooling plant" },
  { id: "distributor", label: "Distributor / wholesaler" },
  { id: "cottage_dairy", label: "Cottage dairy" },
  { id: "mini_dairy", label: "Mini dairy" },
  { id: "processor", label: "Processor" },
] as const;
export type ActivityId = (typeof ACTIVITY_CATEGORIES)[number]["id"];

export type OutletStatus = "active" | "inactive" | "archived";

export interface Outlet {
  id: string;
  name: string;
  location: string;
  activity: ActivityId;
  status: OutletStatus;
  /** Number of posted transactions. Outlets with history can never be hard-deleted. */
  transactionCount: number;
}

export interface Business {
  name: string;
  kraPin: string;
  county: string;
  phone: string;
  currency: "KES";
  timezone: "Africa/Nairobi";
  activities: ActivityId[];
}

export interface AppUser {
  id: string;
  name: string;
  phone: string;
  role: Role;
  outletIds: string[];
}