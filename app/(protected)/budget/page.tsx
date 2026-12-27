import { BudgetWorkspace } from "@/app/components/budget-workspace";
import { getBudget } from "@/lib/data";

export default async function BudgetPage() {
  return <BudgetWorkspace budget={await getBudget()} />;
}
