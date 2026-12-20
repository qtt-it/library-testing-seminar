"use server";

import { cookies } from "next/headers";

import { isLocale, LOCALE_COOKIE } from "./config";

/** Luu ngon ngu nguoi dung chon. Trang tu ve lai sau khi cookie doi. */
export async function setLocale(next: string) {
  if (!isLocale(next)) {
    return;
  }

  const store = await cookies();
  store.set(LOCALE_COOKIE, next, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}
