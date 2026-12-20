-- Mo rong danh muc va bo sung thong tin cho sach.
--
-- Du lieu lay tu Open Library (openlibrary.org), mot du an cua Internet
-- Archive. Ten sach, tac gia, nam xuat ban va ma ISBN deu la that, nen
-- man hinh danh muc trong giong mot thu vien chu khong phai du lieu dat
-- cho co.
--
-- cover_id la ma anh bia ben Open Library. Dia chi anh:
--   https://covers.openlibrary.org/b/id/{cover_id}-M.jpg

ALTER TABLE book ADD COLUMN published_year INTEGER;
ALTER TABLE book ADD COLUMN isbn           VARCHAR(20);
ALTER TABLE book ADD COLUMN page_count     INTEGER;
ALTER TABLE book ADD COLUMN cover_id       INTEGER;

-- Bo sung cho sau quyen da co tu truoc
UPDATE book SET published_year = 2004, isbn = '0471469122', page_count = 234, cover_id = 411112   WHERE book_id = 'B001';
UPDATE book SET published_year = 2008, isbn = '0132350882', page_count = 431, cover_id = 8777008  WHERE book_id = 'B002';
UPDATE book SET published_year = 2002, isbn = '0321146530', page_count = 220, cover_id = 295577   WHERE book_id = 'B003';
UPDATE book SET published_year = 1999, isbn = '0201485672', page_count = 431, cover_id = 893577   WHERE book_id = 'B004';
UPDATE book SET published_year = 1995, isbn = '0201633612', page_count = 395, cover_id = 135182   WHERE book_id = 'B005';
UPDATE book SET published_year = 2001, isbn = '0134685997', page_count = 252, cover_id = 388761   WHERE book_id = 'B006';

INSERT INTO book (book_id, title, author, published_year, isbn, page_count, cover_id, available_copies, reserved) VALUES
  ('B007', 'The Pragmatic Programmer', 'Andrew Hunt', 1999, '9785342616224', 352, 10143650, 4, FALSE),
  ('B008', 'Domain-Driven Design', 'Eric Evans', 2003, '9780321125217', 529, 5548424, 1, FALSE),
  ('B009', 'Code Complete', 'Steve McConnell', 1993, '0735619670', 914, 461500, 2, FALSE),
  ('B010', 'Introduction to Algorithms', 'Thomas H. Cormen', 1990, '9788120340077', 1292, 2341462, 3, FALSE),
  ('B011', 'Building Microservices', 'Sam Newman', 2015, '1491950358', 265, 8513315, 4, FALSE),
  ('B012', 'Head First design patterns', 'Eric Freeman', 2004, '8373617922', 683, 388950, 1, FALSE),
  ('B013', 'Patterns of Enterprise Application Architecture', 'Martin Fowler', 2002, '9780321127426', 533, 192501, 2, FALSE),
  ('B014', 'Clean Architecture', 'Robert C. Martin', 2017, '0134494164', 432, 8605114, 3, FALSE),
  ('B015', 'The Mythical Man-Month', 'Frederick P. Brooks', 1974, '0132119161', 195, 6915361, 4, FALSE),
  ('B016', 'Specification by example', 'Gojko Adzic', 2011, '9781638351368', 270, 8100535, 1, FALSE),
  ('B017', 'Head first Java', 'Kathy Sierra', 2003, '9781491910771', 688, 388761, 2, FALSE);

-- Mot quyen duoc dat truoc va mot quyen het ban, de man hinh danh muc co
-- du cac trang thai ma khong phai sua tay.
UPDATE book SET reserved = TRUE      WHERE book_id = 'B009';
UPDATE book SET available_copies = 0 WHERE book_id = 'B012';
