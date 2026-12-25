import type { Express } from 'express';
import type { Pool } from 'pg';

const catalogue: Record<string, { type: string; on: string; note: string }> = {
  idx_customers_email: { type: 'B-tree', on: '(email)', note: 'Exact match and sorting' },
  idx_customers_email_unique: { type: 'Unique', on: '(email)', note: 'Also rejects duplicates' },
  idx_customers_city: { type: 'Single column', on: '(city)', note: 'Few distinct values, so gains are limited' },
  idx_customers_city_status: { type: 'Composite', on: '(city, account_status)', note: 'Best when filtering by city first' },
  idx_customers_status_city: { type: 'Composite', on: '(account_status, city)', note: 'Best when filtering by status first' },
  idx_customers_suspended_city: { type: 'Partial', on: "(city) WHERE account_status = 'suspended'", note: 'Small; only suspended rows' },
  idx_customers_email_trgm: { type: 'GIN', on: 'USING GIN (email gin_trgm_ops)', note: 'Text search inside values; costly to write' },
};

export function registerIndexRoutes(app: Express, pool: Pool) {
  app.get('/api/indexes', async (_req, res) => {
    const { rows } = await pool.query(
      `SELECT indexname AS name,
              pg_size_pretty(pg_relation_size(format('%I.%I', schemaname, indexname)::regclass)) AS size
       FROM pg_indexes WHERE tablename = 'customers'`
    );
    const existing = new Map(rows.map((r) => [r.name, r.size]));
    res.json(
      Object.entries(catalogue).map(([name, info]) => ({
        name,
        ...info,
        exists: existing.has(name),
        size: existing.get(name) ?? null,
      }))
    );
  });

  app.post('/api/indexes/:name', async (req, res) => {
    const name = req.params.name;
    if (!Object.hasOwn(catalogue, name)) {
      res.status(404).json({ error: 'Unknown index' });
      return;
    }
    const { type, on } = catalogue[name];
    const unique = type === 'Unique' ? 'UNIQUE' : '';
    const sql = `CREATE ${unique} INDEX IF NOT EXISTS ${name} ON customers ${on}`;
    await pool.query(sql);
    await pool.query('ANALYZE customers');
    res.json({ executed: sql });
  });

  app.delete('/api/indexes/:name', async (req, res) => {
    const name = req.params.name;
    if (!Object.hasOwn(catalogue, name)) {
      res.status(404).json({ error: 'Unknown index' });
      return;
    }
    const sql = `DROP INDEX IF EXISTS ${name}`;
    await pool.query(sql);
    res.json({ executed: sql });
  });
}