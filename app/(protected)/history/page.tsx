import { HistoryWorkspace } from "@/app/components/history-workspace";
import { getWishlist } from "@/lib/data";

export default async function HistoryPage() {
  const items = await getWishlist();
  return <HistoryWorkspace items={items.filter((item) => item.bought)} />;
}
