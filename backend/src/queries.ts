export const queries: Record<string, { sql: string; params: unknown[] }> = {
  email: { sql: 'SELECT * FROM customers WHERE email = $1', params: ['irene.kamau50000@example.com'] },
  city: { sql: 'SELECT * FROM customers WHERE city = $1', params: ['Nairobi'] },
  dates: { sql: 'SELECT * FROM customers WHERE registered_at BETWEEN $1 AND $2', params: ['2026-01-01', '2026-01-31'] },
  status: { sql: 'SELECT * FROM customers WHERE account_status = $1', params: ['suspended'] },
  age: { sql: 'SELECT * FROM customers WHERE age = $1', params: [30] },
  combined: { sql: 'SELECT * FROM customers WHERE city = $1 AND account_status = $2', params: ['Kigali', 'suspended'] },
  sorted: { sql: 'SELECT * FROM customers ORDER BY age LIMIT 10', params: [] },
  join: { sql: 'SELECT * FROM customers c JOIN orders o ON o.customer_id = c.id WHERE c.id = $1', params: [50000] },
  joinAll: { sql: 'SELECT * FROM customers c JOIN orders o ON o.customer_id = c.id', params: [] },
};