"use client";

import { Member } from "./types";

const KEY = "library.session";

export function saveSession(member: Member): void {
  window.localStorage.setItem(KEY, JSON.stringify(member));
}

export function currentMember(): Member | null {
  if (typeof window === "undefined") {
    return null;
  }
  const raw = window.localStorage.getItem(KEY);
  if (raw === null) {
    return null;
  }
  try {
    return JSON.parse(raw) as Member;
  } catch {
    return null;
  }
}

export function logout(): void {
  window.localStorage.removeItem(KEY);
}
