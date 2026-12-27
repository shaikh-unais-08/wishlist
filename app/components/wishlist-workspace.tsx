"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import {
  deleteWishlistItem,
  markItemBought,
  saveWishlistItem,
} from "@/app/actions";
import { formatDate, formatRupees } from "@/app/components/format";
import { monthlySavings, planWishlist, type Budget } from "@/lib/plan";
import type { StoredWishlistItem } from "@/lib/data";

type Props = { budget: Budget; items: StoredWishlistItem[] };
type ItemForm = Omit<StoredWishlistItem, "bought" | "pricePaid">;

const emptyItem: ItemForm = {
  id: "",
  name: "",
  price: 0,
  priority: "Medium",
  type: "Want",
  targetDate: null,
  productLink: null,
  note: null,
  createdAt: "",
};

function isRecent(createdAt: string, now: Date): boolean {
  const age = now.getTime() - new Date(createdAt).getTime();
  return age >= 0 && age < 48 * 60 * 60 * 1000;
}

export function WishlistWorkspace({ budget, items, now }: Props & { now: Date }) {
  const [editing, setEditing] = useState<ItemForm | null>(null);
  const [buying, setBuying] = useState<StoredWishlistItem | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const saving = monthlySavings(budget);
  const activeItems = items.filter((item) => !item.bought);
  const plan = useMemo(() => planWishlist(activeItems, saving, now), [activeItems, saving, now]);

  function submitItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        await saveWishlistItem(formData);
        setEditing(null);
      } catch (issue) {
        setError(issue instanceof Error ? issue.message : "Could not save this item.");
      }
    });
  }

  function submitPurchase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        await markItemBought(formData);
        setBuying(null);
      } catch (issue) {
        setError(issue instanceof Error ? issue.message : "Could not update this item.");
      }
    });
  }

  function removeItem(item: StoredWishlistItem) {
    if (!window.confirm(`Remove ${item.name} from your wishlist?`)) return;
    const data = new FormData();
    data.set("id", item.id);
    setError("");
    startTransition(async () => {
      try {
        await deleteWishlistItem(data);
      } catch (issue) {
        setError(issue instanceof Error ? issue.message : "Could not remove this item.");
      }
    });
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR LITTLE MAYBE-LATER LIST</p>
          <h1>The wishlist<span className="heading-period">.</span></h1>
          <p className="page-subtitle">Dream a little. Plan a little. You’ve got this.</p>
        </div>
        <button className="button button-dark heading-action" onClick={() => { setError(""); setEditing({ ...emptyItem }); }}>
          <span aria-hidden="true">＋</span> Add an item
        </button>
      </div>

      {error && !editing && !buying ? <p className="form-error error-banner" role="alert">{error}</p> : null}
      {activeItems.length ? (
        <section className="wishlist-grid" aria-label="Wishlist items">
          {plan.map((item) => {
            const original = activeItems.find((wishlistItem) => wishlistItem.id === item.id);
            if (!original) return null;
            const highPrice = item.price > budget.income * 3;
            return (
              <article className="wishlist-card" key={item.id}>
                <div className="wishlist-card-top">
                  <div className={`priority-mark priority-${item.priority.toLowerCase()}`} aria-hidden="true">
                    {item.priority === "High" ? "✳" : item.priority === "Medium" ? "✦" : "·"}
                  </div>
                  <div className="card-actions">
                    <button className="icon-button" aria-label={`Edit ${item.name}`} onClick={() => { setError(""); setEditing({ ...original }); }}>✎</button>
                    <button className="icon-button icon-delete" aria-label={`Delete ${item.name}`} onClick={() => removeItem(original)}>×</button>
                  </div>
                </div>
                <div className="wishlist-title-row">
                  <h2>{item.name}</h2>
                  {original.type === "Want" && isRecent(original.createdAt, now) ? <span className="think-tag">Think 48 hours</span> : null}
                </div>
                <p className="wishlist-price">{formatRupees(item.price)}</p>
                <div className="tag-row">
                  <span className={`soft-tag tag-${item.priority.toLowerCase()}`}>{item.priority} priority</span>
                  <span className="soft-tag">{item.type}</span>
                </div>
                <div className="wishlist-meta">
                  {item.atRisk && item.requiredMonthlySaving ? (
                    <span className="risk-tag">At risk · {formatRupees(item.requiredMonthlySaving)}/mo</span>
                  ) : <span>{item.months === null ? "Set your budget" : `${item.months} ${item.months === 1 ? "month" : "months"} to go`}</span>}
                  {item.targetDate ? <span>Target {formatDate(item.targetDate)}</span> : null}
                </div>
                {original.note ? <p className="item-note">{original.note}</p> : null}
                {original.productLink ? <a className="product-link" href={original.productLink} target="_blank" rel="noreferrer">View product <span aria-hidden="true">↗</span></a> : null}
                {highPrice ? <p className="gentle-tip">A bigger-ticket find? Compare a few prices and keep an eye on student or festive sales.</p> : null}
                <button className="button button-outline buy-button" onClick={() => { setError(""); setBuying(original); }}>Mark as bought</button>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="panel empty-state wishlist-empty">
          <span className="empty-icon" aria-hidden="true">♡</span>
          <h2>Nothing on your wishlist yet</h2>
          <p>Start with the thing you keep coming back to. We’ll help you plan for it.</p>
          <button className="button button-dark" onClick={() => setEditing({ ...emptyItem })}>Add your first item</button>
        </section>
      )}

      {editing ? (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="item-modal-title">
            <div className="modal-heading">
              <div><p className="eyebrow">{editing.id ? "TWEAK YOUR PLAN" : "A NEW LITTLE PLAN"}</p><h2 id="item-modal-title">{editing.id ? "Edit this item" : "What’s on your mind?"}</h2></div>
              <button className="icon-button modal-close" aria-label="Close dialog" onClick={() => setEditing(null)}>×</button>
            </div>
            <form className="field-form" onSubmit={submitItem}>
              <input type="hidden" name="id" value={editing.id} />
              <label>What do you want to buy?<input name="name" required maxLength={120} defaultValue={editing.name} placeholder="e.g. A keyboard I love" autoFocus /></label>
              <label>About how much?<span className="input-prefix"><span>₹</span><input name="price" type="number" inputMode="numeric" min="1" step="1" required defaultValue={editing.price || ""} placeholder="0" /></span></label>
              <div className="form-two-col">
                <label>Priority<select name="priority" defaultValue={editing.priority}><option>High</option><option>Medium</option><option>Low</option></select></label>
                <label>Is it a need or want?<select name="type" defaultValue={editing.type}><option>Need</option><option>Want</option></select></label>
              </div>
              <div className="form-two-col">
                <label>Target date <span className="optional">(optional)</span><input name="targetDate" type="date" defaultValue={editing.targetDate?.slice(0, 10) ?? ""} /></label>
                <label>Product link <span className="optional">(optional)</span><input name="productLink" type="url" inputMode="url" defaultValue={editing.productLink ?? ""} placeholder="https://" /></label>
              </div>
              <label>A note for later <span className="optional">(optional)</span><textarea name="note" rows={2} maxLength={1000} defaultValue={editing.note ?? ""} placeholder="A color, model, or reason you want it…" /></label>
              {error ? <p className="form-error" role="alert">{error}</p> : null}
              <div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setEditing(null)}>Cancel</button><button type="submit" className="button button-dark" disabled={pending}>{pending ? "Saving…" : "Save to wishlist"}</button></div>
            </form>
          </section>
        </div>
      ) : null}

      {buying ? (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setBuying(null); }}>
          <section className="modal-card purchase-modal" role="dialog" aria-modal="true" aria-labelledby="buy-modal-title">
            <div className="modal-heading">
              <div><p className="eyebrow">A LITTLE WIN, MADE REAL</p><h2 id="buy-modal-title">You got the {buying.name}!</h2><p className="page-subtitle">How much did you actually pay?</p></div>
              <button className="icon-button modal-close" aria-label="Close dialog" onClick={() => setBuying(null)}>×</button>
            </div>
            <form className="field-form" onSubmit={submitPurchase}>
              <input type="hidden" name="id" value={buying.id} />
              <label>Price paid<span className="input-prefix"><span>₹</span><input name="pricePaid" type="number" inputMode="numeric" min="0" step="1" required defaultValue={buying.price} /></span></label>
              <p className="form-hint">We’ll move it to your purchase history.</p>
              {error ? <p className="form-error" role="alert">{error}</p> : null}
              <div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setBuying(null)}>Not yet</button><button type="submit" className="button button-dark" disabled={pending}>{pending ? "Updating…" : "Mark as bought"}</button></div>
            </form>
          </section>
        </div>
      ) : null}
    </div>
  );
}
