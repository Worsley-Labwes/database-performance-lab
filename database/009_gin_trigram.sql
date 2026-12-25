CREATE EXTENSION IF NOT EXISTS pg_trgm;
DROP INDEX IF EXISTS idx_customers_email_trgm;

-- BEFORE
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers WHERE email LIKE '%kamau50000%';

CREATE INDEX idx_customers_email_trgm ON customers
USING GIN (email gin_trgm_ops);
ANALYZE customers;

-- AFTER
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers WHERE email LIKE '%kamau50000%';

SELECT pg_size_pretty(pg_relation_size('idx_customers_email_trgm')) AS gin_size;