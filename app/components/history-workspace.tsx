"use client";

import { useState, useTransition, type FormEvent } from "react";
import { deleteHistoryItem, updateHistoryItem } from "@/app/actions";
import { formatRupees } from "@/app/components/format";
import type { StoredWishlistItem } from "@/lib/data";

export function HistoryWorkspace({ items }: { items: StoredWishlistItem[] }) {
  const [editing, setEditing] = useState<StoredWishlistItem | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function submitEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        await updateHistoryItem(formData);
        setEditing(null);
      } catch (issue) {
        setError(issue instanceof Error ? issue.message : "Could not update this history entry.");
      }
    });
  }

  function removeEntry(item: StoredWishlistItem) {
    if (!window.confirm(`Delete ${item.name} from your history? This can't be undone.`)) return;
    const formData = new FormData();
    formData.set("id", item.id);
    setError("");
    startTransition(async () => {
      try {
        await deleteHistoryItem(formData);
      } catch (issue) {
        setError(issue instanceof Error ? issue.message : "Could not delete this history entry.");
      }
    });
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">THE THINGS YOU MADE HAPPEN</p>
          <h1>Your history<span className="heading-period">.</span></h1>
          <p className="page-subtitle">A little reminder of what you’ve saved up for and brought home.</p>
        </div>
      </div>

      {error && !editing ? <p className="form-error error-banner" role="alert">{error}</p> : null}

      {items.length ? (
        <section className="history-grid" aria-label="Purchased items">
          {items.map((item) => (
            <article className="history-card" key={item.id}>
              <div className="history-card-top">
                <span className="history-check" aria-hidden="true">✓</span>
                <div className="history-card-actions">
                  <button className="icon-button" aria-label={`Edit ${item.name}`} onClick={() => { setError(""); setEditing(item); }}>✎</button>
                  <button className="icon-button icon-delete" aria-label={`Delete ${item.name}`} onClick={() => removeEntry(item)}>×</button>
                </div>
              </div>
              <p className="eyebrow">BOUGHT</p>
              <h2>{item.name}</h2>
              <p className="history-paid">{formatRupees(item.pricePaid ?? item.price)}<span> paid</span></p>
              <p className="history-planned">Planned price: {formatRupees(item.price)}</p>
              {item.note ? <p className="item-note">{item.note}</p> : null}
            </article>
          ))}
        </section>
      ) : (
        <section className="panel empty-state wishlist-empty">
          <span className="empty-icon" aria-hidden="true">✓</span>
          <h2>Your wins will show up here</h2>
          <p>When you mark a wishlist item as bought, it’ll move here so you can look back anytime.</p>
        </section>
      )}

      {editing ? (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}>
          <section className="modal-card purchase-modal" role="dialog" aria-modal="true" aria-labelledby="history-modal-title">
            <div className="modal-heading">
              <div><p className="eyebrow">UPDATE YOUR RECORD</p><h2 id="history-modal-title">Edit purchase</h2></div>
              <button className="icon-button modal-close" aria-label="Close dialog" onClick={() => setEditing(null)}>×</button>
            </div>
            <form className="field-form" onSubmit={submitEdit}>
              <input type="hidden" name="id" value={editing.id} />
              <label>Item name<input name="name" required maxLength={120} defaultValue={editing.name} autoFocus /></label>
              <label>Planned price<span className="input-prefix"><span>₹</span><input name="price" type="number" inputMode="numeric" min="1" step="1" required defaultValue={editing.price} /></span></label>
              <label>Price actually paid<span className="input-prefix"><span>₹</span><input name="pricePaid" type="number" inputMode="numeric" min="0" step="1" required defaultValue={editing.pricePaid ?? editing.price} /></span></label>
              <label>Note <span className="optional">(optional)</span><textarea name="note" rows={2} maxLength={1000} defaultValue={editing.note ?? ""} /></label>
              {error ? <p className="form-error" role="alert">{error}</p> : null}
              <div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setEditing(null)}>Cancel</button><button type="submit" className="button button-dark" disabled={pending}>{pending ? "Saving…" : "Save changes"}</button></div>
            </form>
          </section>
        </div>
      ) : null}
    </div>
  );
}
