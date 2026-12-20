-- Username and email make sign-in usable outside the seeded classroom IDs.
-- member_id stays as the immutable internal identifier used by loans.
ALTER TABLE member ADD COLUMN username VARCHAR(30);
ALTER TABLE member ADD COLUMN email VARCHAR(254);

UPDATE member
SET username = LOWER(member_id),
    email = LOWER(member_id) || '@library.hoasen.local';

ALTER TABLE member ALTER COLUMN username SET NOT NULL;
ALTER TABLE member ALTER COLUMN email SET NOT NULL;

CREATE UNIQUE INDEX uq_member_username ON member(username);
CREATE UNIQUE INDEX uq_member_email ON member(email);
