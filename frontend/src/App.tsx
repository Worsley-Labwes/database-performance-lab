import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import PlanTree from './PlanTree';

type Index = { name: string; type: string; note: string; exists: boolean; size: string | null };
type Stats = { records: string; indexes: string; size: string };
type Result = { sql: string; executionTimeMs: number; rowCount: number; buffers: number; indexesUsed: string[]; plan: unknown };
type Run = Result & { n: number; label: string };

const queryNames = ['email', 'city', 'dates', 'status', 'age', 'combined', 'sorted', 'join', 'joinAll'];
const STORAGE_KEY = 'perf-lab-history';

function loadHistory(): Run[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

async function api<T>(url: string, method = 'GET'): Promise<T> {
  const res = await fetch(url, { method });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export default function App() {
  const [indexes, setIndexes] = useState<Index[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [query, setQuery] = useState('email');
  const [runs, setRuns] = useState<Run[]>(loadHistory);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(runs));
    } catch {
      // history just won't be saved
    }
  }, [runs]);

  async function task(work: () => Promise<void>) {
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }

  const refresh = async () => {
    setIndexes(await api<Index[]>('/api/indexes'));
    setStats(await api<Stats>('/api/stats'));
  };

  useEffect(() => { task(refresh); }, []);

  const toggle = (i: Index) => task(async () => {
    await api(`/api/indexes/${i.name}`, i.exists ? 'DELETE' : 'POST');
    await refresh();
  });

  const run = () => task(async () => {
    const results: Result[] = [];
    for (let k = 0; k < 5; k++) results.push(await api<Result>(`/api/queries/${query}`));
    results.sort((a, b) => a.executionTimeMs - b.executionTimeMs);
    setRuns((old) => {
      const n = (old.at(-1)?.n ?? 0) + 1;
      return [...old, { ...results[2], n, label: `#${n} ${query}` }].slice(-20);
    });
  });

  const last = runs.at(-1);
  const average = runs.length
    ? (runs.reduce((sum, r) => sum + r.executionTimeMs, 0) / runs.length).toFixed(3)
    : '-';

  const cards = [
    ['Customers', stats?.records ?? '-'],
    ['Indexes', stats?.indexes ?? '-'],
    ['Database size', stats?.size ?? '-'],
    ['Average time (ms)', average],
  ];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 space-y-6">
      <h1 className="text-2xl font-bold">Database Performance Lab</h1>
      {error && <p className="text-red-400">{error}</p>}

      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {cards.map(([title, value]) => (
          <div key={title} className="rounded bg-slate-900 p-4">
            <p className="text-sm text-slate-400">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">Indexes on customers</h2>
        {indexes.map((i) => (
          <div key={i.name} className="flex justify-between gap-4 rounded bg-slate-900 p-3">
            <div>
              <p className="font-mono">{i.name}</p>
              <p className="text-sm text-slate-400">{i.type}: {i.note} {i.size && `(${i.size})`}</p>
            </div>
            <button disabled={busy} onClick={() => toggle(i)}
              className="rounded bg-sky-600 px-3 disabled:opacity-50">
              {i.exists ? 'Drop' : 'Create'}
            </button>
          </div>
        ))}
      </section>

      <section className="flex gap-3">
        <select value={query} onChange={(e) => setQuery(e.target.value)} className="rounded bg-slate-800 p-2">
          {queryNames.map((q) => <option key={q}>{q}</option>)}
        </select>
        <button disabled={busy} onClick={run} className="rounded bg-emerald-600 px-4 disabled:opacity-50">
          {busy ? 'Working…' : 'Run query'}
        </button>
        <button disabled={busy} onClick={() => setRuns([])} className="rounded bg-slate-700 px-4">
          Clear history
        </button>
      </section>

      {last && (
        <section className="space-y-4">
          <pre className="rounded bg-slate-900 p-3 overflow-x-auto">{last.sql}</pre>
          <p>{last.rowCount} rows returned</p>

          {(['executionTimeMs', 'buffers'] as const).map((key) => (
            <div key={key}>
              <h2 className="font-semibold">{key === 'buffers' ? 'Buffers' : 'Execution time (ms)'}</h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={runs}>
                  <XAxis dataKey="label" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ background: '#0f172a' }} />
                  <Bar dataKey={key} fill="#38bdf8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ))}

          <ul className="text-sm font-mono">
            {runs.map((r) => (
              <li key={r.n}>
                {r.label}: {r.executionTimeMs} ms, {r.buffers} buffers, {r.indexesUsed.join(', ') || 'no index'}
              </li>
            ))}
          </ul>

          <div>
            <h2 className="font-semibold">Execution plan</h2>
            <PlanTree node={last.plan} />
          </div>
        </section>
      )}
    </main>
  );
}