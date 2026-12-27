"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatMonth, formatRupees } from "@/app/components/format";
import { monthlySavings, planWishlist } from "@/lib/plan";
import type { Budget } from "@/lib/plan";
import type { StoredWishlistItem } from "@/lib/data";

export function HomeDashboard({
  budget,
  items,
  now,
}: {
  budget: Budget;
  items: StoredWishlistItem[];
  now: Date;
}) {
  const baseSaving = monthlySavings(budget);
  const [whatIfSaving, setWhatIfSaving] = useState(baseSaving);
  const plan = useMemo(
    () => planWishlist(items, whatIfSaving, now),
    [items, whatIfSaving, now],
  );
  const next = plan[0];
  const total = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="page-stack">
      <div className="page-heading home-heading">
        <div>
          <p className="eyebrow">A LITTLE CLOSER, EVERY MONTH</p>
          <h1>Your plans, in progress<span className="heading-period">.</span></h1>
          <p className="page-subtitle">A good thing is worth making a plan for.</p>
        </div>
        <Link href="/wishlist" className="button button-dark heading-action">
          <span aria-hidden="true">＋</span> Add to wishlist
        </Link>
      </div>

      <section className="saving-hero" aria-label="Monthly savings">
        <div className="saving-hero-copy">
          <div className="hero-label"><span className="hero-dot" /> MONTHLY SAVING POWER</div>
          <h2>{formatRupees(baseSaving)}<span className="per-month"> / month</span></h2>
          <p>{baseSaving > 0 ? "Your plans are getting closer, one month at a time." : "Set up your budget to see what you can put aside."}</p>
        </div>
        <div className="hero-decoration" aria-hidden="true">
          <span className="hero-orbit orbit-one" />
          <span className="hero-orbit orbit-two" />
          <span className="hero-spark">✳</span>
        </div>
      </section>

      <section className="summary-grid summary-grid-two" aria-label="Wishlist summary">
        <article className="summary-card">
          <span className="summary-label">WISHLIST TOTAL</span>
          <strong>{formatRupees(total)}</strong>
          <span className="summary-foot">{items.length} {items.length === 1 ? "thing" : "things"} on your list</span>
        </article>
        <article className="summary-card">
          <span className="summary-label">ACTIVE ITEMS</span>
          <strong>{items.length}</strong>
          <span className="summary-foot">Ready when you are</span>
        </article>
      </section>

      <div className="home-columns">
        <section className="panel next-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">UP NEXT</p>
              <h2>Your next little win</h2>
            </div>
            <span className="step-badge">01</span>
          </div>
          {next ? (
            <div className="next-content">
              <div className="next-item-row">
                <div className="item-avatar" aria-hidden="true">✳</div>
                <div className="next-item-name">
                  <strong>{next.name}</strong>
                  <span>{next.type} · {next.priority} priority</span>
                </div>
                <strong className="next-price">{formatRupees(next.price)}</strong>
              </div>
              <div className="next-bottom-row">
                <span>{next.months === null ? "Set your budget" : `${next.months} ${next.months === 1 ? "month" : "months"} to go`}</span>
                {next.expectedDate ? <span>Est. {formatMonth(next.expectedDate)}</span> : null}
              </div>
              {next.atRisk && next.requiredMonthlySaving ? (
                <p className="risk-note">At risk · Save {formatRupees(next.requiredMonthlySaving)} / month to meet your target.</p>
              ) : null}
            </div>
          ) : (
            <div className="empty-state compact-empty">
              <span className="empty-icon" aria-hidden="true">✳</span>
              <h3>Your next win is waiting</h3>
              <p>Add something you’re saving for and we’ll make a plan together.</p>
              <Link href="/wishlist" className="text-link">Add your first item <span aria-hidden="true">→</span></Link>
            </div>
          )}
        </section>

        <section className="panel what-if-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">JUST CURIOUS?</p>
              <h2>What if you saved…</h2>
            </div>
            <span className="what-if-icon" aria-hidden="true">↗</span>
          </div>
          <p className="what-if-amount">{formatRupees(whatIfSaving)}<span> / month</span></p>
          <label className="sr-only" htmlFor="what-if-slider">Try a different monthly saving amount</label>
          <input
            id="what-if-slider"
            className="saving-slider"
            type="range"
            min="0"
            max={Math.max(30_000, baseSaving * 2)}
            step="500"
            value={whatIfSaving}
            onChange={(event) => setWhatIfSaving(Number(event.target.value))}
          />
          <div className="slider-labels"><span>₹0</span><span>{formatRupees(Math.max(30_000, baseSaving * 2))}</span></div>
          <p className="what-if-foot">Just a little daydream. Your budget stays the same.</p>
        </section>
      </div>

      <section className="panel upcoming-panel">
        <div className="section-heading upcoming-heading">
          <div>
            <p className="eyebrow">IN YOUR QUEUE</p>
            <h2>Little things, big plans</h2>
          </div>
          <Link className="text-link" href="/wishlist">See wishlist <span aria-hidden="true">→</span></Link>
        </div>
        {plan.length > 1 ? (
          <div className="upcoming-list">
            {plan.slice(1, 5).map((item, index) => (
              <div className="upcoming-row" key={item.id}>
                <span className="queue-number">{String(index + 2).padStart(2, "0")}</span>
                <span className="upcoming-name">{item.name}<small>{item.type} · {item.priority}</small></span>
                <span className="upcoming-date">
                  {item.atRisk ? <span className="risk-tag">At risk</span> : null}
                  {item.months === 0 ? "Ready now" : item.months === null ? "Set your budget" : `About ${item.months} mo.`}
                </span>
                <strong className="upcoming-price">{formatRupees(item.price)}</strong>
              </div>
            ))}
          </div>
        ) : (
          <p className="upcoming-empty">{plan.length === 1 ? "This is the first of many little wins." : "Your wishlist is a blank page. Add something you love."}</p>
        )}
      </section>
    </div>
  );
}
