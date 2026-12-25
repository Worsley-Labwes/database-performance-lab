\if :{?rows}
\else
  \set rows 100000
\endif

WITH base AS (
    SELECT COALESCE(MAX(id), 0) AS start FROM customers
),
raw AS (
    SELECT
        base.start + g AS n,
        (ARRAY['Amina','Brian','Cynthia','David','Esther','Felix','Grace','Hassan','Irene','James'])
            [1 + floor(random() * 10)::int] AS first_name,
        (ARRAY['Otieno','Wanjiku','Mutua','Chebet','Kamau','Achieng','Mwangi','Kiptoo','Njeri','Omar'])
            [1 + floor(random() * 10)::int] AS last_name,
        random() AS city_roll,
        random() AS status_roll
    FROM base, generate_series(1, :rows) AS g
),
shaped AS (
    SELECT *,
        CASE
            WHEN city_roll < 0.40 THEN 'Nairobi'
            WHEN city_roll < 0.55 THEN 'Mombasa'
            WHEN city_roll < 0.65 THEN 'Kisumu'
            WHEN city_roll < 0.75 THEN 'Nakuru'
            WHEN city_roll < 0.80 THEN 'Eldoret'
            WHEN city_roll < 0.90 THEN 'Kampala'
            ELSE 'Kigali'
        END AS city
    FROM raw
)
INSERT INTO customers
    (full_name, email, phone, city, country, account_status, registered_at, age)
SELECT
    first_name || ' ' || last_name,
    lower(first_name || '.' || last_name || n || '@example.com'),
    'TEST-' || lpad(n::text, 9, '0'),
    city,
    CASE city WHEN 'Kampala' THEN 'Uganda'
              WHEN 'Kigali'  THEN 'Rwanda'
              ELSE 'Kenya' END,
    CASE WHEN status_roll < 0.85 THEN 'active'
         WHEN status_roll < 0.97 THEN 'inactive'
         ELSE 'suspended' END,
    CURRENT_DATE - floor(random() * 1825)::int,
    18 + floor(random() * 63)::int
FROM shaped;

VACUUM ANALYZE customers;