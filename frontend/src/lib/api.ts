import {
  ActionResult,
  ApiError,
  BookPage,
  BookDetail,
  Loan,
  Member,
  RegisterInput,
} from "./types";

// Same-origin API calls let the Next server proxy to Spring Boot. This works
// from a classroom laptop and Selenium in Docker
// without exposing a different hostname to each browser.
const BASE = "";

function languageHeaders(extra: HeadersInit = {}): Headers {
  const headers = new Headers(extra);
  const match =
    typeof document === "undefined"
      ? undefined
      : document.cookie.match(/(?:^|;\\s*)LOCALE=(vi|en)(?:;|$)/);

  // Spring Boot reads this same header to resolve its response from
  // libs/i18n. Vietnamese remains the explicit fallback for a fresh browser.
  headers.set("Accept-Language", match?.[1] ?? "vi");
  return headers;
}

/*
 * Tat ca luat nghiep vu nam ben Java. Phia nay chi goi API,
 * khong tinh toan lai, de hai ben khong bao gio lech nhau.
 */

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    cache: "no-store",
    headers: languageHeaders(),
  });
  if (!res.ok) {
    throw new Error(`GET ${path} that bai: ${res.status}`);
  }
  return res.json();
}

export async function login(
  identifier: string,
  password: string,
): Promise<Member | null> {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: languageHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ identifier, password }),
  });

  if (res.status === 401 || res.status === 400) {
    return null;
  }
  if (!res.ok) {
    throw new Error(`Dang nhap that bai: ${res.status}`);
  }
  return res.json();
}

export class RequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly fields: Record<string, string> = {},
  ) {
    super(message);
    this.name = "RequestError";
  }
}

export async function register(input: RegisterInput): Promise<Member> {
  const res = await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: languageHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as ApiError | null;
    throw new RequestError(
      payload?.message ?? `Registration failed: ${res.status}`,
      res.status,
      payload?.fields ?? {},
    );
  }
  return res.json();
}

export function listBooks(page = 0, query = "", size = 10): Promise<BookPage> {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size),
  });
  if (query.trim() !== "") {
    params.set("query", query.trim());
  }
  return get<BookPage>(`/api/books?${params.toString()}`);
}

export function getBook(bookId: string): Promise<BookDetail> {
  return get<BookDetail>(`/api/books/${encodeURIComponent(bookId)}`);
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
    { method: "POST", headers: languageHeaders() },
  );
  return res.json();
}

export async function renew(loanId: string, days = 7): Promise<ActionResult> {
  const res = await fetch(
    `${BASE}/api/loans/${encodeURIComponent(loanId)}/renew?days=${encodeURIComponent(days)}`,
    { method: "POST", headers: languageHeaders() },
  );
  return res.json();
}

/**
 * Ket thuc mot luot muon. Backend giu lai phieu voi trang thai RETURNED de
 * nguoi dung van xem duoc lich su; DELETE chi bo no khoi danh sach dang muon.
 */
export async function returnLoan(loanId: string): Promise<ActionResult> {
  const res = await fetch(`${BASE}/api/loans/${encodeURIComponent(loanId)}`, {
    method: "DELETE",
    headers: languageHeaders(),
  });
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
  return `${Math.round(n).toLocaleString("vi-VN")}đ`;
}
