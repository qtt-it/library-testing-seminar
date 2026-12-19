-- Bang thanh vien
CREATE TABLE member (
    member_id      VARCHAR(20)  PRIMARY KEY,
    full_name      VARCHAR(100) NOT NULL,
    type           VARCHAR(20)  NOT NULL,
    password       VARCHAR(100) NOT NULL,
    borrowed_count INTEGER      NOT NULL DEFAULT 0,
    unpaid_fee     DOUBLE PRECISION NOT NULL DEFAULT 0,
    locked         BOOLEAN      NOT NULL DEFAULT FALSE
);

-- Bang sach
CREATE TABLE book (
    book_id          VARCHAR(20)  PRIMARY KEY,
    title            VARCHAR(200) NOT NULL,
    author           VARCHAR(100),
    available_copies INTEGER      NOT NULL DEFAULT 0,
    reserved         BOOLEAN      NOT NULL DEFAULT FALSE
);

-- Bang phieu muon
CREATE TABLE loan (
    loan_id     VARCHAR(20) PRIMARY KEY,
    book_id     VARCHAR(20) NOT NULL REFERENCES book(book_id),
    member_id   VARCHAR(20) NOT NULL REFERENCES member(member_id),
    borrow_date DATE        NOT NULL,
    due_date    DATE        NOT NULL,
    renew_count INTEGER     NOT NULL DEFAULT 0,
    status      VARCHAR(20) NOT NULL
);

CREATE INDEX idx_loan_member ON loan(member_id);
