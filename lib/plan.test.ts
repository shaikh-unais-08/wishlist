import assert from "node:assert/strict";
import test from "node:test";
import {
  monthlySavings,
  orderWishlist,
  planWishlist,
  type Budget,
  type WishlistItem,
} from "./plan";

const budget: Budget = { income: 25_000, expenses: 10_000, buffer: 3_000 };
const wishlist: WishlistItem[] = [
  {
    id: "macbook",
    name: "MacBook",
    price: 100_000,
    priority: "Medium",
    type: "Want",
    targetDate: null,
    createdAt: "2026-01-01",
  },
  {
    id: "keyboard",
    name: "Keyboard",
    price: 5_000,
    priority: "High",
    type: "Need",
    targetDate: null,
    createdAt: "2026-01-01",
  },
];

test("monthly savings never falls below zero", () => {
  assert.equal(monthlySavings(budget), 12_000);
  assert.equal(monthlySavings({ ...budget, expenses: 30_000 }), 0);
});

test("orders by priority, type, target date, and price", () => {
  const entries = [
    { ...wishlist[0], id: "low", priority: "Low" as const, type: "Need" as const },
    { ...wishlist[0], id: "want", priority: "High" as const, type: "Want" as const },
    { ...wishlist[0], id: "dated-later", priority: "High" as const, type: "Need" as const, targetDate: "2026-12-01" },
    { ...wishlist[0], id: "dated-expensive", price: 8_000, priority: "High" as const, type: "Need" as const, targetDate: "2026-06-01" },
    { ...wishlist[1], id: "dated-cheap", targetDate: "2026-06-01" },
    { ...wishlist[1], id: "need" },
  ];
  assert.deepEqual(orderWishlist(entries).map((item) => item.id), [
    "dated-cheap",
    "dated-expensive",
    "dated-later",
    "need",
    "want",
    "low",
  ]);
});

test("plans sequential purchases using the full price of each goal", () => {
  const plan = planWishlist(wishlist, monthlySavings(budget), new Date("2026-01-15"));
  assert.deepEqual(
    plan.map(({ name, remaining, months }) => ({ name, remaining, months })),
    [
      { name: "Keyboard", remaining: 5_000, months: 1 },
      { name: "MacBook", remaining: 105_000, months: 9 },
    ],
  );
});

test("zero monthly savings never yields infinity or NaN", () => {
  const [entry] = planWishlist([wishlist[0]], 0);
  assert.equal(entry.months, null);
  assert.equal(entry.expectedDate, null);
  assert.equal(Number.isFinite(entry.remaining), true);
});

test("flags target dates that cannot be met at the current saving rate", () => {
  const [entry] = planWishlist(
    [{ ...wishlist[0], price: 20_000, targetDate: "2026-03-01" }],
    5_000,
    new Date("2026-01-15"),
  );
  assert.equal(entry.atRisk, true);
  assert.equal(entry.requiredMonthlySaving, 10_000);
});
