export type MemberType = "STUDENT" | "LECTURER" | "LIBRARIAN";

export type LoanStatus = "BORROWED" | "OVERDUE" | "RETURNED" | "LOST";

export interface Member {
  memberId: string;
  fullName: string;
  type: MemberType;
  borrowedCount: number;
  unpaidFee: number;
  locked: boolean;
}

export interface Book {
  bookId: string;
  title: string;
  author: string;
  availableCopies: number;
  reserved: boolean;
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
}

/** Ket qua mot thao tac nghiep vu, kem ly do khi bi tu choi. */
export interface ActionResult {
  ok: boolean;
  reason: string;
}
