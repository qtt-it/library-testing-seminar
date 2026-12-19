-- Moi thanh vien o day phuc vu mot truong hop kiem thu khac nhau.
INSERT INTO member (member_id, full_name, type, password, borrowed_count, unpaid_fee, locked) VALUES
  ('SV001', 'Quan Trung Thanh', 'STUDENT',   '123456', 0, 0,     FALSE),
  ('SV002', 'Le Thi Mai',       'STUDENT',   '123456', 3, 0,     FALSE),
  ('SV003', 'Tran Van Hung',    'STUDENT',   '123456', 1, 60000, FALSE),
  ('SV004', 'Pham Thu Ha',      'STUDENT',   '123456', 2, 50000, FALSE),
  ('GV001', 'Nguyen Van An',    'LECTURER',  '123456', 4, 0,     FALSE),
  ('TT001', 'Vo Thi Lan',       'LIBRARIAN', '123456', 0, 0,     FALSE),
  ('SV009', 'Dang Minh Quan',   'STUDENT',   '123456', 0, 0,     TRUE);

INSERT INTO book (book_id, title, author, available_copies, reserved) VALUES
  ('B001', 'The Art of Software Testing', 'Glenford J. Myers', 3, FALSE),
  ('B002', 'Clean Code',                  'Robert C. Martin',  1, FALSE),
  ('B003', 'Test Driven Development',     'Kent Beck',         0, FALSE),
  ('B004', 'Refactoring',                 'Martin Fowler',     2, TRUE),
  ('B005', 'Design Patterns',             'Gang of Four',      5, FALSE),
  ('B006', 'Effective Java',              'Joshua Bloch',      1, FALSE);

INSERT INTO loan (loan_id, book_id, member_id, borrow_date, due_date, renew_count, status) VALUES
  ('L001', 'B001', 'SV002', '2026-12-01', '2026-12-25', 0, 'BORROWED'),
  ('L002', 'B005', 'SV002', '2026-11-20', '2026-12-22', 2, 'BORROWED'),
  ('L003', 'B004', 'SV002', '2026-12-05', '2026-12-28', 0, 'BORROWED'),
  ('L004', 'B002', 'SV003', '2026-11-01', '2026-12-10', 1, 'BORROWED'),
  ('L005', 'B006', 'GV001', '2026-12-10', '2027-01-10', 0, 'BORROWED');
