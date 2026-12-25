CREATE EXTENSION IF NOT EXISTS pageinspect;

-- How tall is the tree?
SELECT root, level FROM bt_metap('idx_customers_email');

-- How many pages does the index have?
SELECT pg_relation_size('idx_customers_email') / 8192 AS index_pages;

-- What is on the first leaf page?
SELECT type, live_items, free_size
FROM bt_page_stats('idx_customers_email', 1);