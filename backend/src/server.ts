import express from 'express';
import pg from 'pg';
import { queries } from './queries.js';
import { registerIndexRoutes } from './indexes.js';

const pool = new pg.Pool({ options: '-c max_parallel_workers_per_gather=0' });
const app = express();

function indexesUsed(node: any): string[] {
  const own = node['Index Name'] ? [node['Index Name']] : [];
  return own.concat((node.Plans ?? []).flatMap(indexesUsed));
}

app.get('/api/stats', async (_req, res) => {
  const { rows } = await pool.query(`
    SELECT (SELECT count(*) FROM customers) AS records,
           (SELECT count(*) FROM pg_indexes WHERE schemaname = 'public') AS indexes,
           pg_size_pretty(pg_database_size(current_database())) AS size`);
  res.json(rows[0]);
});

app.get('/api/queries/:name', async (req, res) => {
  const name = req.params.name;
  if (!Object.hasOwn(queries, name)) {
    res.status(404).json({ error: 'Unknown query' });
    return;
  }
  const { sql, params } = queries[name];
  const result = await pool.query(`EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) ${sql}`, params);
  const explain = result.rows[0]['QUERY PLAN'][0];
  const root = explain.Plan;
  res.json({
    sql,
    params,
    executionTimeMs: explain['Execution Time'],
    rowCount: root['Actual Rows'],
    buffers: root['Shared Hit Blocks'] + root['Shared Read Blocks'],
    indexesUsed: indexesUsed(root),
    plan: root,
  });
});

registerIndexRoutes(app, pool);
app.listen(3001, () => console.log('API on http://localhost:3001'));