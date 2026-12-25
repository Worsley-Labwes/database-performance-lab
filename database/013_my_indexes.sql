CREATE INDEX IF NOT EXISTS idx_customers_suspended_recent
ON customers (registered_at DESC)
WHERE account_status = 'suspended';
ANALYZE customers;

EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers WHERE account_status = 'suspended'
ORDER BY registered_at DESC LIMIT 20;