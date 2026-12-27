export type Priority = "High" | "Medium" | "Low";
export type ItemType = "Need" | "Want";

export type WishlistItem = {
  id: string;
  name: string;
  price: number;
  priority: Priority;
  type: ItemType;
  targetDate: string | null;
  createdAt: string;
};

export type PlanEntry = WishlistItem & {
  remaining: number;
  months: number | null;
  expectedDate: Date | null;
  atRisk: boolean;
  requiredMonthlySaving: number | null;
};

export type Budget = {
  income: number;
  expenses: number;
  buffer: number;
};

const priorityOrder: Record<Priority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

export function monthlySavings(budget: Budget): number {
  return Math.max(0, budget.income - budget.expenses - budget.buffer);
}

export function orderWishlist(items: WishlistItem[]): WishlistItem[] {
  return [...items].sort((a, b) => {
    const priority = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (priority !== 0) return priority;

    const type = Number(a.type === "Want") - Number(b.type === "Want");
    if (type !== 0) return type;

    const aTarget = a.targetDate ? Date.parse(a.targetDate) : Number.POSITIVE_INFINITY;
    const bTarget = b.targetDate ? Date.parse(b.targetDate) : Number.POSITIVE_INFINITY;
    if (aTarget !== bTarget) return aTarget - bTarget;

    return a.price - b.price;
  });
}

function monthOffset(from: Date, count: number): Date {
  const result = new Date(from);
  const day = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + count);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}

export function planWishlist(
  items: WishlistItem[],
  savingPerMonth: number,
  now = new Date(),
): PlanEntry[] {
  let cumulativePrice = 0;

  return orderWishlist(items).map((item) => {
    cumulativePrice += item.price;
    const neededAtThisPoint = cumulativePrice;
    const months =
      neededAtThisPoint === 0
        ? 0
        : savingPerMonth > 0
          ? Math.ceil(neededAtThisPoint / savingPerMonth)
          : null;
    const expectedDate = months === null ? null : monthOffset(now, months);

    let atRisk = false;
    let requiredMonthlySaving: number | null = null;
    if (item.targetDate && neededAtThisPoint > 0) {
      const target = new Date(`${item.targetDate}T00:00:00`);
      const monthDifference =
        (target.getFullYear() - now.getFullYear()) * 12 +
        target.getMonth() -
        now.getMonth();
      const monthsUntilTarget = Math.max(1, monthDifference);
      requiredMonthlySaving = Math.ceil(neededAtThisPoint / monthsUntilTarget);
      atRisk = savingPerMonth < requiredMonthlySaving;
    }

    return {
      ...item,
      remaining: neededAtThisPoint,
      months,
      expectedDate,
      atRisk,
      requiredMonthlySaving,
    };
  });
}
