DROP INDEX IF EXISTS idx_customers_city_status;
DROP INDEX IF EXISTS idx_customers_status_city;
CREATE INDEX idx_customers_status_city ON customers (account_status, city);
ANALYZE customers;

-- A: both columns (written in the opposite order)
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers WHERE account_status = 'suspended' AND city = 'Kigali';

-- B: city only
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers WHERE city = 'Kigali';

-- C: status only
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers WHERE account_status = 'suspended';