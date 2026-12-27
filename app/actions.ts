"use server";

import { revalidatePath } from "next/cache";
import { requireActionSession } from "@/lib/auth";
import { database } from "@/lib/db";

function amount(value: FormDataEntryValue | null, label: string, allowZero = false): number {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${label} must be a whole rupee amount.`);
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed > 2_147_483_647 || parsed < (allowZero ? 0 : 1)) {
    throw new Error(`${label} must be a whole rupee amount.`);
  }
  return parsed;
}

function invalidateApp(): void {
  revalidatePath("/", "layout");
}

export async function saveWishlistItem(formData: FormData): Promise<void> {
  await requireActionSession();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const price = amount(formData.get("price"), "Price");
  const priority = String(formData.get("priority") ?? "");
  const type = String(formData.get("type") ?? "");
  const targetDate = String(formData.get("targetDate") ?? "").trim() || null;
  const note = String(formData.get("note") ?? "").trim() || null;
  const rawLink = String(formData.get("productLink") ?? "").trim();

  if (name.length < 1 || name.length > 120) throw new Error("Name must be between 1 and 120 characters.");
  if (!["High", "Medium", "Low"].includes(priority)) throw new Error("Choose a valid priority.");
  if (!["Need", "Want"].includes(type)) throw new Error("Choose Need or Want.");
  if (note && note.length > 1000) throw new Error("Notes must be 1,000 characters or fewer.");
  const parsedTargetDate = targetDate
    ? Date.parse(`${targetDate}T00:00:00.000Z`)
    : Number.NaN;
  const validTargetDate =
    !targetDate ||
    (/^\d{4}-\d{2}-\d{2}$/.test(targetDate) &&
      Number.isFinite(parsedTargetDate) &&
      new Date(parsedTargetDate).toISOString().slice(0, 10) === targetDate);
  if (!validTargetDate) {
    throw new Error("Choose a valid target date.");
  }

  let productLink: string | null = null;
  if (rawLink) {
    try {
      const url = new URL(rawLink);
      if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error();
      productLink = url.toString();
    } catch {
      throw new Error("Product link must be a valid http or https URL.");
    }
  }

  const sql = database();
  if (id) {
    await sql`
      UPDATE wishlist_items
      SET name = ${name}, price = ${price}, priority = ${priority}, type = ${type},
        target_date = ${targetDate}, product_link = ${productLink}, note = ${note}
      WHERE id = ${id}::uuid AND bought = FALSE
    `;
  } else {
    await sql`
      INSERT INTO wishlist_items (name, price, priority, type, target_date, product_link, note)
      VALUES (${name}, ${price}, ${priority}, ${type}, ${targetDate}, ${productLink}, ${note})
    `;
  }
  invalidateApp();
}

export async function deleteWishlistItem(formData: FormData): Promise<void> {
  await requireActionSession();
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Choose a valid wishlist item.");
  const sql = database();
  await sql`DELETE FROM wishlist_items WHERE id = ${id}::uuid AND bought = FALSE`;
  invalidateApp();
}

export async function markItemBought(formData: FormData): Promise<void> {
  await requireActionSession();
  const id = String(formData.get("id") ?? "");
  const pricePaid = amount(formData.get("pricePaid"), "Price paid", true);
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Choose a valid wishlist item.");

  const sql = database();
  const changed = await sql`
    UPDATE wishlist_items SET bought = TRUE, price_paid = ${pricePaid}
    WHERE id = ${id}::uuid AND bought = FALSE
    RETURNING id
  `;
  if (changed.length === 0) throw new Error("That item is no longer available to mark as bought.");
  invalidateApp();
}

export async function updateHistoryItem(formData: FormData): Promise<void> {
  await requireActionSession();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const price = amount(formData.get("price"), "Planned price");
  const pricePaid = amount(formData.get("pricePaid"), "Price paid", true);
  const note = String(formData.get("note") ?? "").trim() || null;

  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Choose a valid history entry.");
  if (name.length < 1 || name.length > 120) throw new Error("Name must be between 1 and 120 characters.");
  if (note && note.length > 1000) throw new Error("Notes must be 1,000 characters or fewer.");

  const sql = database();
  const changed = await sql`
    UPDATE wishlist_items
    SET name = ${name}, price = ${price}, price_paid = ${pricePaid}, note = ${note}
    WHERE id = ${id}::uuid AND bought = TRUE
    RETURNING id
  `;
  if (changed.length === 0) throw new Error("That history entry could not be found.");
  invalidateApp();
}

export async function deleteHistoryItem(formData: FormData): Promise<void> {
  await requireActionSession();
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Choose a valid history entry.");

  const sql = database();
  const removed = await sql`
    DELETE FROM wishlist_items WHERE id = ${id}::uuid AND bought = TRUE RETURNING id
  `;
  if (removed.length === 0) throw new Error("That history entry could not be found.");
  invalidateApp();
}

export async function updateBudget(formData: FormData): Promise<void> {
  await requireActionSession();
  const income = amount(formData.get("income"), "Monthly income", true);
  const expenses = amount(formData.get("expenses"), "Fixed expenses", true);
  const buffer = amount(formData.get("buffer"), "Safety buffer", true);
  const sql = database();
  await sql`
    UPDATE budget SET income = ${income}, expenses = ${expenses}, buffer = ${buffer},
      updated_at = NOW() WHERE id = 1
  `;
  invalidateApp();
}

