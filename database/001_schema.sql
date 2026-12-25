DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name      TEXT NOT NULL,
    email          TEXT NOT NULL,  -- deliberately not UNIQUE yet
    phone          TEXT NOT NULL,  -- fictional
    city           TEXT NOT NULL,
    country        TEXT NOT NULL,
    account_status TEXT NOT NULL
        CHECK (account_status IN ('active', 'inactive', 'suspended')),
    registered_at  DATE NOT NULL,
    age            INT  NOT NULL CHECK (age BETWEEN 18 AND 80)
);