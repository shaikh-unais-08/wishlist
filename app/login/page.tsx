import type { Metadata } from "next";
import { login } from "@/app/login/actions";

export const metadata: Metadata = { title: "Unlock your wishlist" };
export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="brand-mark" aria-hidden="true">w</div>
        <p className="eyebrow">YOUR LITTLE MONEY PLAN</p>
        <h1>Make room for<br />what matters.</h1>
        <p className="login-copy">A calm place for the things you’re saving up for.</p>
        <form action={login} className="login-form">
          <label htmlFor="passcode">Your passcode</label>
          <input
            id="passcode"
            name="passcode"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your passcode"
            required
            autoFocus
          />
          {error ? <p className="form-error" role="alert">That passcode didn’t match. Try again.</p> : null}
          <button type="submit" className="button button-primary button-wide">Unlock my wishlist</button>
        </form>
        <p className="private-note"><span aria-hidden="true">●</span> Just for you, always.</p>
      </section>
    </main>
  );
}
