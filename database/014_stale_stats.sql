DROP TABLE IF EXISTS stats_demo;
CREATE TABLE stats_demo (LIKE customers) WITH (autovacuum_enabled = false);

INSERT INTO stats_demo SELECT * FROM customers LIMIT 1000;
CREATE INDEX ON stats_demo (city);
ANALYZE stats_demo;

-- Add 100,000 rows with a city the statistics have never seen
INSERT INTO stats_demo
SELECT id, full_name, email, phone, 'Garissa', country,
       account_status, registered_at, age
FROM customers LIMIT 100000;

-- Stale statistics
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM stats_demo WHERE city = 'Garissa';

ANALYZE stats_demo;

-- Fresh statistics
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM stats_demo WHERE city = 'Garissa';