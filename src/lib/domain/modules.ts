import {
  LayoutDashboard,
  Milk,
  Boxes,
  ArrowLeftRight,
  ShoppingCart,
  Receipt,
  Wallet,
  Coins,
  BookOpen,
  BarChart3,
  Users,
  Store,
  Settings,
  Rocket,
  type LucideIcon,
} from "lucide-react";

export type ModuleStatus = "available" | "demo" | "planned";

export interface ModuleDef {
  slug: string;
  label: string;
  icon: LucideIcon;
  group: "Operations" | "Finance" | "Insights" | "Administration";
  phase: number;
  summary: string;
  scope: string[];
}

/** Placeholder modules served by the generic /$module route. Order = planned rollout. */
export const MODULES: ModuleDef[] = [
  {
    slug: "milk-reception",
    label: "Milk Reception",
    icon: Milk,
    group: "Operations",
    phase: 3,
    summary:
      "Record milk deliveries from suppliers into a collection centre or outlet, with quality checks.",
    scope: [
      "Supplier deliveries (central or direct-to-outlet)",
      "Quality tests: density, alcohol, butterfat, temperature",
      "Accept / reject with reasons",
      "Supplier payables posted to the ledger",
    ],
  },
  {
    slug: "inventory",
    label: "Inventory",
    icon: Boxes,
    group: "Operations",
    phase: 4,
    summary:
      "Stock on hand per outlet, in litres and units, with adjustments recorded as journal entries.",
    scope: [
      "Stock by outlet and product",
      "Spoilage and adjustment reasons",
      "Production batches from versioned recipes",
      "Historical recipe snapshots",
    ],
  },
  {
    slug: "transfers",
    label: "Transfers",
    icon: ArrowLeftRight,
    group: "Operations",
    phase: 4,
    summary:
      "Move stock between outlets within the same business, with dispatch and receipt confirmation.",
    scope: [
      "Dispatch and receive steps",
      "Variance on receipt",
      "Hub-and-spoke and hybrid distribution",
    ],
  },
  {
    slug: "sales",
    label: "Sales",
    icon: ShoppingCart,
    group: "Operations",
    phase: 5,
    summary: "Fast counter sales (POS) in KES. Cash and M-Pesa only — no customer credit accounts.",
    scope: [
      "Quick-tap counter screen",
      "Price and product snapshots on each sale",
      "Reversal instead of deletion",
      "Works offline, syncs later",
    ],
  },
  {
    slug: "purchases",
    label: "Purchases",
    icon: Receipt,
    group: "Finance",
    phase: 6,
    summary:
      "Purchases with or without a permanent supplier account; optional requisition and approval.",
    scope: [
      "One-off (walk-in) suppliers allowed",
      "Optional approval workflow per business",
      "Accrual-basis posting",
    ],
  },
  {
    slug: "expenses",
    label: "Expenses",
    icon: Wallet,
    group: "Finance",
    phase: 6,
    summary: "Operational expenses by category and outlet, posted to the ledger.",
    scope: [
      "Expense categories mapped to accounts",
      "Receipt attachments",
      "Reversal and adjustment entries",
    ],
  },
  {
    slug: "petty-cash",
    label: "Petty Cash",
    icon: Coins,
    group: "Finance",
    phase: 7,
    summary: "A dedicated petty cash float per outlet with top-ups, payouts and counts.",
    scope: ["Float top-ups and payouts", "Cash counts and variances", "Petty cash book per outlet"],
  },
  {
    slug: "accounting",
    label: "Accounting",
    icon: BookOpen,
    group: "Finance",
    phase: 7,
    summary: "Double-entry ledger underneath every operation, shown in simple terms by default.",
    scope: [
      "Chart of accounts",
      "Journals generated from operations",
      "Accrual default, optional cash-basis reports",
      "Period close",
    ],
  },
  {
    slug: "reports",
    label: "Reports",
    icon: BarChart3,
    group: "Insights",
    phase: 8,
    summary: "Daily operational and financial reports by outlet and business.",
    scope: [
      "Daily milk balance",
      "Sales and margin by outlet",
      "Profit & loss, balance sheet",
      "Audit trail viewer",
    ],
  },
  {
    slug: "settings",
    label: "Settings",
    icon: Settings,
    group: "Administration",
    phase: 1,
    summary:
      "Business-wide preferences: currency (KES), timezone (Africa/Nairobi), units and approval rules.",
    scope: [
      "Currency, timezone, units",
      "Optional purchase approval",
      "Regulatory classifications (informational)",
    ],
  },
];

export interface NavItem {
  to: "/" | "/setup" | "/outlets" | "/users";
  label: string;
  icon: LucideIcon;
  group: ModuleDef["group"] | "Home";
}

export const CORE_NAV: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, group: "Home" },
  { to: "/setup", label: "Business setup", icon: Rocket, group: "Home" },
  { to: "/outlets", label: "Outlets", icon: Store, group: "Administration" },
  { to: "/users", label: "Users & Roles", icon: Users, group: "Administration" },
];

export function findModule(slug: string): ModuleDef | undefined {
  return MODULES.find((m) => m.slug === slug);
}