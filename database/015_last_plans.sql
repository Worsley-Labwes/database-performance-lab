VACUUM ANALYZE customers;

-- Index Only Scan: the index already holds the requested column
EXPLAIN (ANALYZE, BUFFERS)
SELECT email FROM customers WHERE email = 'irene.kamau50000@example.com';

-- Merge Join: other join types disabled for this demonstration only
SET enable_hashjoin = off;
SET enable_nestloop = off;

EXPLAIN (ANALYZE, BUFFERS)
SELECT c.id, o.amount FROM customers c
JOIN orders o ON o.customer_id = c.id
ORDER BY c.id;

RESET enable_hashjoin;
RESET enable_nestloop;