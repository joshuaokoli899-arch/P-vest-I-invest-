export type Plan = {
  key: string;
  label: string;
  amount: number;
  daily: number;
  cycle: number;
  total: number;
  tier: "product" | "vip";
};

export const PRODUCT_PLANS: Plan[] = [
  {
    key: "p1",
    label: "Product 1",
    amount: 3000,
    daily: 300,
    cycle: 20,
    total: 6000,
    tier: "product",
  },
  {
    key: "p2",
    label: "Product 2",
    amount: 6500,
    daily: 650,
    cycle: 20,
    total: 13000,
    tier: "product",
  },
  {
    key: "p3",
    label: "Product 3",
    amount: 13500,
    daily: 1350,
    cycle: 20,
    total: 27000,
    tier: "product",
  },
  {
    key: "p4",
    label: "Product 4",
    amount: 25000,
    daily: 2500,
    cycle: 20,
    total: 57000,
    tier: "product",
  },
  {
    key: "p5",
    label: "Product 5",
    amount: 56000,
    daily: 5600,
    cycle: 20,
    total: 112000,
    tier: "product",
  },
];

export const VIP_PLANS: Plan[] = [
  {
    key: "v1",
    label: "VIP 1",
    amount: 110000,
    daily: 14300,
    cycle: 16,
    total: 228800,
    tier: "vip",
  },
  {
    key: "v2",
    label: "VIP 2",
    amount: 250000,
    daily: 32500,
    cycle: 16,
    total: 520000,
    tier: "vip",
  },
  {
    key: "v3",
    label: "VIP 3",
    amount: 500000,
    daily: 65000,
    cycle: 16,
    total: 1040000,
    tier: "vip",
  },
  {
    key: "v4",
    label: "VIP 4",
    amount: 1500000,
    daily: 195000,
    cycle: 16,
    total: 3120000,
    tier: "vip",
  },
];

export const ALL_PLANS = [...PRODUCT_PLANS, ...VIP_PLANS];

export const formatNaira = (n: number) =>
  "₦" + n.toLocaleString("en-NG", { maximumFractionDigits: 0 });
