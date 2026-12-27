import { connection } from "next/server";
import { WishlistWorkspace } from "@/app/components/wishlist-workspace";
import { getBudget, getWishlist } from "@/lib/data";

export default async function WishlistPage() {
  await connection();
  const now = new Date();
  const [budget, items] = await Promise.all([getBudget(), getWishlist()]);
  return <WishlistWorkspace budget={budget} now={now} items={items} />;
}
