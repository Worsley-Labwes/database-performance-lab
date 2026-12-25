# Database Performance Lab

A hands-on app for learning PostgreSQL indexing using real execution plans.

**Stack:** React, TypeScript, Vite, Tailwind, Recharts, Node.js, Express, node-postgres, PostgreSQL 18

## Features

- 100,000+ fictional customer records
- Create and drop indexes from the dashboard
- Predefined queries measured with `EXPLAIN (ANALYZE, BUFFERS)`
- Execution plan tree, comparison charts and query history

## Setup

Create the database, then load the scripts in this order:

```powershell
$psql = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
& $psql -U postgres -h localhost -c "CREATE DATABASE perf_lab;"
foreach ($f in "001_schema","002_seed","009_gin_trigram","010_orders_joins","012_scenarios") {
  & $psql -U postgres -h localhost -d perf_lab -f "database\$f.sql"
}
```

Create `backend/.env` with `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD` and `PGDATABASE`.

In two terminals, run `npm install` and then `npm run dev` in `backend` and in `frontend`.

## Results (100,000 rows, one machine, timings vary)

| Experiment                            | Before (buffers / ms) | After (buffers / ms) |
| ------------------------------------- | --------------------- | -------------------- |
| Email search, B-tree                  | 1562 / 22.061         | 4 / 0.091            |
| `lower(email)`, expression index      | 1562 / 99.000         | 4 / 0.138            |
| City search, index on city            | 1562 / 24.188         | 1572 / 3.440         |
| Text inside email, GIN trigram        | 1562 / 51.227         | 29 / 0.952           |
| Customer join, index on `customer_id` | 1917 / 54.980         | 8 / 0.185            |
| Newest suspended, partial index       | 1355 / 4.119          | 22 / 0.278           |

**Writes:** inserting 100,000 rows took 475 ms without indexes and 6,727 ms with four indexes (19 MB).

**Table size (500,000 rows):** the indexed email search still used 4 buffers. The unindexed age search used 7,849.

## Stale statistics

After inserting 100,000 rows with a new city, without running `ANALYZE`, PostgreSQL estimated 1 row instead of 100,000 and chose an Index Scan (55.263 ms). After `ANALYZE`, it estimated 99,953 rows and chose a Seq Scan (40.942 ms).

## Other plan types

- **Index Only Scan:** selecting only `email` used 4 buffers with 0 heap fetches.
- **Merge Join (forced for demonstration):** joining customers to 300,000 orders used about 301,000 buffers and took 1,563 ms.

## What I learned

- An index must match the query's condition (`lower(email)` needs its own index).
- Fewer rows returned doesn't mean fewer pages read.
- Column order matters in composite indexes; PostgreSQL 18 can sometimes skip the first column.
- Partial indexes stay small by covering only the rows needed.
- An index can remove a sort as well as find rows.
- Every index costs storage and slows writes.
