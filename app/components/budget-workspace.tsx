"use client";

import { useState, useTransition, type FormEvent } from "react";
import { updateBudget } from "@/app/actions";
import { formatRupees } from "@/app/components/format";
import { monthlySavings, type Budget } from "@/lib/plan";

export function BudgetWorkspace({ budget }: { budget: Budget }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const available = monthlySavings(budget);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        await updateBudget(data);
      } catch (issue) {
        setError(issue instanceof Error ? issue.message : "Could not save your budget.");
      }
    });
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">A PLAN THAT FEELS LIKE YOURS</p>
          <h1>Your budget<span className="heading-period">.</span></h1>
          <p className="page-subtitle">Keep it honest, keep it comfortable. There’s no wrong pace.</p>
        </div>
      </div>
      {error ? <p className="form-error error-banner" role="alert">{error}</p> : null}

      <section className="budget-overview">
        <div>
          <span className="summary-label">YOU CAN SET ASIDE</span>
          <p className="budget-amount">{formatRupees(available)}<span> / month</span></p>
          <p className="budget-equation">{formatRupees(budget.income)} income − {formatRupees(budget.expenses)} expenses − {formatRupees(budget.buffer)} buffer</p>
        </div>
        <div className="budget-overview-icon" aria-hidden="true">↗</div>
      </section>

      <article className="panel budget-panel budget-settings-panel">
        <div className="section-heading">
          <div><p className="eyebrow">THE MONTHLY PICTURE</p><h2>Your numbers</h2></div>
          <span className="what-if-icon" aria-hidden="true">✎</span>
        </div>
        <form className="field-form budget-form" onSubmit={submit}>
          <label>Monthly salary or stipend<span className="input-prefix"><span>₹</span><input name="income" type="number" inputMode="numeric" min="0" step="1" required defaultValue={budget.income} /></span></label>
          <label>Fixed monthly expenses<span className="input-prefix"><span>₹</span><input name="expenses" type="number" inputMode="numeric" min="0" step="1" required defaultValue={budget.expenses} /></span><span className="field-hint">Rent, bills, transport, subscriptions…</span></label>
          <label>Safety buffer<span className="input-prefix"><span>₹</span><input name="buffer" type="number" inputMode="numeric" min="0" step="1" required defaultValue={budget.buffer} /></span><span className="field-hint">A little breathing room for surprises.</span></label>
          <button className="button button-dark button-wide" type="submit" disabled={pending}>{pending ? "Saving…" : "Save budget"}</button>
        </form>
      </article>

      {available === 0 ? <p className="budget-reassurance"><span aria-hidden="true">✳</span> It’s okay if there’s nothing left to save this month. Your plan can wait until things feel easier.</p> : null}
    </div>
  );
}
