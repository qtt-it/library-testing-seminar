export type MemberType = "STUDENT" | "LECTURER" | "LIBRARIAN";

export type LoanStatus = "BORROWED" | "OVERDUE" | "RETURNED" | "LOST";

export interface Member {
  memberId: string;
  fullName: string;
  username?: string;
  email?: string;
  type: MemberType;
  borrowedCount: number;
  unpaidFee: number;
  locked: boolean;
}

export interface RegisterInput {
  fullName: string;
  username: string;
  email: string;
  password: string;
}

export interface ApiError {
  code: string;
  message: string;
  fields?: Record<string, string>;
}

export interface Book {
  bookId: string;
  title: string;
  author: string;
  publishedYear: number | null;
  isbn: string | null;
  pageCount: number | null;
  coverUrl: string | null;
  availableCopies: number;
  reserved: boolean;
}

export interface BookPage {
  items: Book[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface BookDetail {
  book: Book;
  description: string | null;
  subjects: string[];
  sourceUrl: string | null;
  metadataAvailable: boolean;
}

export interface Loan {
  loanId: string;
  bookId: string;
  bookTitle: string;
  memberId: string;
  borrowDate: string;
  dueDate: string;
  renewCount: number;
  status: LoanStatus;
  daysLate: number;
  estimatedLateFee: number;
}

/** Ket qua mot thao tac nghiep vu, kem ly do khi bi tu choi. */
export interface ActionResult {
  ok: boolean;
  reason: string;
  addedDays: number | null;
  dueDate: string | null;
}
