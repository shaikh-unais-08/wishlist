"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { logout } from "@/app/login/actions";

const tabs = [
  { href: "/", label: "Home", icon: "⌂" },
  { href: "/wishlist", label: "Wishlist", icon: "♡" },
  { href: "/budget", label: "Budget", icon: "▤" },
  { href: "/history", label: "History", icon: "✓" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <Link className="brand-lockup" href="/" aria-label="Wishwell home">
          <span className="brand-mark">w</span>
          <span>wishwell<span className="brand-period">.</span></span>
        </Link>
        <p className="sidebar-label">YOUR SPACE</p>
        <nav className="side-nav" aria-label="Main navigation">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={`nav-link ${pathname === tab.href ? "nav-link-active" : ""}`}
            >
              <span className="nav-icon" aria-hidden="true">{tab.icon}</span>
              {tab.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="tiny-sun" aria-hidden="true">✳</span>
            <p>Little by little,<br />you get there.</p>
          </div>
          <form action={logout}>
            <button type="submit" className="sign-out">Sign out <span aria-hidden="true">↗</span></button>
          </form>
        </div>
      </aside>
      <div className="main-column">
        <header className="mobile-header">
          <Link className="brand-lockup" href="/">
            <span className="brand-mark">w</span>
            <span>wishwell<span className="brand-period">.</span></span>
          </Link>
          <form action={logout}>
            <button type="submit" className="mobile-sign-out" aria-label="Sign out">↗</button>
          </form>
        </header>
        <main className="page-content">{children}</main>
      </div>
      <nav className="bottom-nav" aria-label="Main navigation">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`bottom-nav-link ${pathname === tab.href ? "bottom-nav-active" : ""}`}
          >
            <span className="nav-icon" aria-hidden="true">{tab.icon}</span>
            <span>{tab.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
