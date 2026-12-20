-- A catalogue needs enough records to exercise real pagination. Keep the
-- original 17 hand-curated records, then add 103 deterministic records so
-- every fresh database has exactly 120 titles (B001 through B120).
WITH RECURSIVE series(n) AS (
    VALUES (18)
    UNION ALL
    SELECT n + 1 FROM series WHERE n < 120
)
INSERT INTO book (
    book_id, title, author, published_year, isbn, page_count, cover_id,
    available_copies, reserved
)
SELECT
    'B' || LPAD(CAST(n AS VARCHAR), 3, '0'),
    CASE MOD(n, 8)
        WHEN 0 THEN 'Software Testing in Practice, Volume ' || n
        WHEN 1 THEN 'Human-Centred Interface Design, Volume ' || n
        WHEN 2 THEN 'Modern Information Systems, Volume ' || n
        WHEN 3 THEN 'Data Structures for Students, Volume ' || n
        WHEN 4 THEN 'Foundations of Digital Business, Volume ' || n
        WHEN 5 THEN 'Web Engineering Essentials, Volume ' || n
        WHEN 6 THEN 'Research Methods for Technology, Volume ' || n
        ELSE 'Programming Patterns Collection, Volume ' || n
    END,
    CASE MOD(n, 5)
        WHEN 0 THEN 'Hoa Sen Library Collection'
        WHEN 1 THEN 'Faculty of Technology'
        WHEN 2 THEN 'Faculty of Business'
        WHEN 3 THEN 'Faculty of Design'
        ELSE 'Academic Press'
    END,
    2000 + MOD(n, 25),
    '9780000' || LPAD(CAST(n AS VARCHAR), 6, '0'),
    180 + MOD(n * 17, 620),
    NULL,
    1 + MOD(n, 5),
    MOD(n, 17) = 0
FROM series;
