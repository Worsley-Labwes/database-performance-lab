DROP INDEX IF EXISTS idx_customers_status_city;
DROP INDEX IF EXISTS idx_customers_email;

-- Unique
CREATE UNIQUE INDEX idx_customers_email_unique ON customers (email);

-- This should FAIL: the email already exists
INSERT INTO customers
    (full_name, email, phone, city, country, account_status, registered_at, age)
VALUES
    ('Test Person', 'irene.kamau50000@example.com', 'TEST-X',
     'Nairobi', 'Kenya', 'active', CURRENT_DATE, 30);

-- Partial: suspended customers only
CREATE INDEX idx_customers_suspended_city ON customers (city)
WHERE account_status = 'suspended';
ANALYZE customers;

EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers WHERE account_status = 'suspended' AND city = 'Kigali';

EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers WHERE account_status = 'active' AND city = 'Kigali';

SELECT pg_size_pretty(pg_relation_size('idx_customers_suspended_city')) AS partial_size,
       pg_size_pretty(pg_relation_size('idx_customers_email_unique'))   AS unique_size;