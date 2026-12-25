CREATE INDEX idx_customers_email_lower ON customers (lower(email));
ANALYZE customers;

EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers WHERE lower(email) = 'irene.kamau50000@example.com';