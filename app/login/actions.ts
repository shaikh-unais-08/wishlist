"use server";

import { createSessionToken, requireActionSession, SESSION_COOKIE, signIn } from "@/lib/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function login(formData: FormData): Promise<void> {
  const passcode = String(formData.get("passcode") ?? "");
  if (!(await signIn(passcode))) redirect("/login?error=1");

  const { token, expires } = createSessionToken();
  (await cookies()).set(SESSION_COOKIE, token, {
    expires,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  });
  redirect("/");
}

export async function logout(): Promise<void> {
  await requireActionSession();
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
