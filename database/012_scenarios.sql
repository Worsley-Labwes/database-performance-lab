DROP TABLE IF EXISTS write_plain, write_indexed;

ALTER TABLE orders
ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL
DEFAULT now() - random() * INTERVAL '365 days';
VACUUM ANALYZE orders;

-- Screen 1
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders WHERE customer_id = 50000
ORDER BY created_at DESC LIMIT 10;

-- Screen 2
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers WHERE account_status = 'suspended'
ORDER BY registered_at DESC LIMIT 20;