---
title: Library business rules
type: specification
status: active
updated: 2026-12-20
---

# Library business rules

## Circulation

| ID | Rule | Observable result |
| --- | --- | --- |
| BR-01 | A student may borrow at most 3 books; a lecturer may borrow at most 10. | Borrowing is refused once the corresponding limit is reached. |
| BR-02 | A locked account cannot borrow. | Borrowing is refused before a loan is created. |
| BR-03 | A member with unpaid fees greater than 50,000 VND cannot borrow. | Exactly 50,000 VND is allowed; 50,000.01 VND is refused. |
| BR-04 | A book with zero available copies cannot be borrowed. | Availability is never negative. |
| BR-05 | Borrowing creates a 14-day loan. | The loan, member count, and book availability change atomically. |
| BR-06 | Returning an active loan restores one available copy and reduces the member count without going below zero. | A returned/lost/missing-related-data loan is refused as appropriate. |

## Renewal

| ID | Rule | Observable result |
| --- | --- | --- |
| BR-07 | A loan can be renewed at most twice. | A third request is refused. |
| BR-08 | One renewal can add a chosen 1–7 days. | The API returns `addedDays` and the new `dueDate`. |
| BR-09 | A reserved book cannot be renewed. | The due date and renewal count stay unchanged. |
| BR-10 | Only a currently borrowed, on-time loan can be renewed. | Returned, lost, or overdue loans are refused; an overdue loan is marked accordingly. |
| BR-11 | Renewal is free. | The UI explicitly displays a 0 VND renewal fee; it does not disguise a late fee as a renewal fee. |

## Late fees

| ID | Rule |
| --- | --- |
| BR-12 | 1–7 late days: 5,000 VND per day. |
| BR-13 | 8–30 late days: first 7 days at 5,000 VND/day, remaining days at 10,000 VND/day. |
| BR-14 | More than 30 late days is treated as lost and costs a flat 200,000 VND. |
| BR-15 | A lecturer pays 50% of the calculated normal late fee. |
| BR-16 | Normal late fees are capped at 150,000 VND; the lost-book fee is not capped. |

The API supplies `daysLate` and `estimatedLateFee` on loan summaries. The frontend formats that value but never recomputes it.

## Identity and language

- Login accepts a member ID, username, or email plus password.
- Registration requires: full name 2–100 characters; username 3–30 characters using letters, digits, dot, underscore, or hyphen; a valid email address; password 8–64 characters.
- The `Accept-Language` request header selects localized API feedback. UI and API message keys are shared under `libs/i18n`.

