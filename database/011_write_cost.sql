DROP TABLE IF EXISTS write_plain, write_indexed;
CREATE TABLE write_plain   (LIKE customers);
CREATE TABLE write_indexed (LIKE customers);

CREATE INDEX ON write_indexed (email);
CREATE INDEX ON write_indexed (city, account_status);
CREATE INDEX ON write_indexed (age);
CREATE INDEX ON write_indexed USING GIN (email gin_trgm_ops);

\timing on
INSERT INTO write_plain   SELECT * FROM customers;
INSERT INTO write_indexed SELECT * FROM customers;
\timing off

SELECT relname,
       pg_size_pretty(pg_relation_size(oid)) AS table_size,
       pg_size_pretty(pg_indexes_size(oid))  AS index_size
FROM pg_class
WHERE relname IN ('write_plain', 'write_indexed');