import "server-only";
import { database } from "@/lib/db";
import type { Budget, ItemType, Priority, WishlistItem } from "@/lib/plan";

export type StoredWishlistItem = WishlistItem & {
  productLink: string | null;
  note: string | null;
  bought: boolean;
  pricePaid: number | null;
};

export async function getBudget(): Promise<Budget> {
  const sql = database();
  const rows = await sql`SELECT income, expenses, buffer FROM budget WHERE id = 1`;
  if (!rows[0]) throw new Error("The budget row is missing. Run the initial database migration.");
  return {
    income: Number(rows[0].income),
    expenses: Number(rows[0].expenses),
    buffer: Number(rows[0].buffer),
  };
}

export async function getWishlist(): Promise<StoredWishlistItem[]> {
  const sql = database();
  const rows = await sql`
    SELECT id, name, price, priority, type, target_date::text AS "targetDate",
      product_link AS "productLink", note, bought, price_paid AS "pricePaid",
      created_at::text AS "createdAt"
    FROM wishlist_items
    ORDER BY created_at DESC
  `;
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    price: Number(row.price),
    priority: row.priority as Priority,
    type: row.type as ItemType,
    targetDate: row.targetDate ? String(row.targetDate) : null,
    productLink: row.productLink ? String(row.productLink) : null,
    note: row.note ? String(row.note) : null,
    bought: Boolean(row.bought),
    pricePaid: row.pricePaid === null ? null : Number(row.pricePaid),
    createdAt: String(row.createdAt),
  }));
}
