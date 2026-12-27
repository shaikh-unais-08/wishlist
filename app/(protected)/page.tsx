import { connection } from "next/server";
import { HomeDashboard } from "@/app/components/home-dashboard";
import { getBudget, getWishlist } from "@/lib/data";

export default async function HomePage() {
  await connection();
  const now = new Date();
  const [budget, items] = await Promise.all([getBudget(), getWishlist()]);
  return <HomeDashboard budget={budget} now={now} items={items.filter((item) => !item.bought)} />;
}
