import type { ReactNode } from "react";
import { connection } from "next/server";
import { requireSession } from "@/lib/auth";
import { AppShell } from "@/app/components/app-shell";

export const instant = false;

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  await connection();
  await requireSession();
  return <AppShell>{children}</AppShell>;
}
