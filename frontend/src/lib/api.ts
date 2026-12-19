import { ActionResult, Book, Loan, Member } from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

/*
 * Tat ca luat nghiep vu nam ben Java. Phia nay chi goi API,
 * khong tinh toan lai, de hai ben khong bao gio lech nhau.
 */

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`GET ${path} that bai: ${res.status}`);
  }
  return res.json();
}

export async function login(
  memberId: string,
  password: string,
): Promise<Member | null> {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ memberId, password }),
  });

  if (res.status === 401 || res.status === 400) {
    return null;
  }
  if (!res.ok) {
    throw new Error(`Dang nhap that bai: ${res.status}`);
  }
  return res.json();
}

export function listBooks(): Promise<Book[]> {
  return get<Book[]>("/api/books");
}

export function loansOf(memberId: string): Promise<Loan[]> {
  return get<Loan[]>(`/api/loans?memberId=${encodeURIComponent(memberId)}`);
}

export function canBorrow(
  bookId: string,
  memberId: string,
): Promise<ActionResult> {
  return get<ActionResult>(
    `/api/loans/can-borrow?bookId=${encodeURIComponent(bookId)}` +
      `&memberId=${encodeURIComponent(memberId)}`,
  );
}

export async function borrow(
  bookId: string,
  memberId: string,
): Promise<ActionResult> {
  const res = await fetch(
    `${BASE}/api/loans/borrow?bookId=${encodeURIComponent(bookId)}` +
      `&memberId=${encodeURIComponent(memberId)}`,
    { method: "POST" },
  );
  return res.json();
}

export async function renew(loanId: string): Promise<ActionResult> {
  const res = await fetch(
    `${BASE}/api/loans/${encodeURIComponent(loanId)}/renew`,
    { method: "POST" },
  );
  return res.json();
}

export async function lateFee(
  daysLate: number,
  memberId: string,
): Promise<{ daysLate: number; memberType: string; fee: number }> {
  return get(
    `/api/fees/late?daysLate=${daysLate}&memberId=${encodeURIComponent(memberId)}`,
  );
}

export function money(n: number): string {
  return `${n.toLocaleString("vi-VN")}d`;
}
