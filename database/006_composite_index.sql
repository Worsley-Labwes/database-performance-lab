DROP INDEX IF EXISTS idx_customers_city_status;
CREATE INDEX idx_customers_city_status ON customers (city, account_status);
ANALYZE customers;

-- A: both columns
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers WHERE city = 'Kigali' AND account_status = 'suspended';

-- B: first column only
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers WHERE city = 'Kigali';

-- C: second column only
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers WHERE account_status = 'suspended';