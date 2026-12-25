DROP TABLE IF EXISTS orders;
CREATE TABLE orders (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES customers(id),
    amount      NUMERIC(10,2) NOT NULL
);

INSERT INTO orders (customer_id, amount)
SELECT 1 + floor(random() * 100000)::bigint,
       round((random() * 5000)::numeric, 2)
FROM generate_series(1, 300000);
VACUUM ANALYZE orders;

-- A: one customer's orders, no index on customer_id
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers c JOIN orders o ON o.customer_id = c.id
WHERE c.id = 50000;

CREATE INDEX idx_orders_customer_id ON orders (customer_id);

-- B: the same query with the index
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers c JOIN orders o ON o.customer_id = c.id
WHERE c.id = 50000;

-- C: every customer joined to every order
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM customers c JOIN orders o ON o.customer_id = c.id;