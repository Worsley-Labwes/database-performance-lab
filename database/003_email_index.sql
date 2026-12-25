-- Clear indexes left over from earlier experiments
DROP INDEX IF EXISTS idx_customers_city;
DROP INDEX IF EXISTS idx_customers_age;
DROP INDEX IF EXISTS idx_customers_status;
DROP INDEX IF EXISTS idx_customers_email;

-- BEFORE
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers WHERE email = 'irene.kamau50000@example.com';

CREATE INDEX idx_customers_email ON customers(email);

-- AFTER
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers WHERE email = 'irene.kamau50000@example.com';

-- What the index costs in storage
SELECT pg_size_pretty(pg_relation_size('customers'))           AS table_size,
       pg_size_pretty(pg_relation_size('idx_customers_email')) AS index_size;