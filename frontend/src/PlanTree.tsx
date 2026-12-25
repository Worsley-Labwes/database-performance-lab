const help: Record<string, string> = {
  'Seq Scan': 'Reads every page of the table',
  'Index Scan': 'Walks the index, then fetches rows from the table',
  'Index Only Scan': 'Answers from the index, visiting the table only if needed',
  'Bitmap Index Scan': 'Collects the locations of matching rows',
  'Bitmap Heap Scan': 'Visits those table pages in physical order',
  'Sort': 'Orders rows before passing them on',
  'Limit': 'Stops after enough rows',
  'Nested Loop': 'For each outer row, looks up matching inner rows',
  'Hash Join': 'Builds a hash table from one side, probes it with the other',
  'Hash': 'Builds the lookup table',
  'Merge Join': 'Walks two sorted inputs together',
};

export default function PlanTree({ node }: { node: any }) {
  return (
    <div className="border-l-2 border-sky-700 pl-4 mt-2">
      <div className="rounded bg-slate-900 p-3">
        <p className="font-semibold">
          {node['Node Type']}
          {node['Index Name'] && <span className="text-sky-400"> using {node['Index Name']}</span>}
          {node['Relation Name'] && <span className="text-slate-400"> on {node['Relation Name']}</span>}
        </p>
        <p className="text-sm text-slate-400">{help[node['Node Type']]}</p>
        <p className="text-sm font-mono">
          cost {node['Total Cost']} | {node['Actual Total Time']} ms | rows {node['Actual Rows']} (est. {node['Plan Rows']}) | loops {node['Actual Loops']} | hit {node['Shared Hit Blocks']} | read {node['Shared Read Blocks']}
        </p>
      </div>
      {node.Plans?.map((child: any, i: number) => <PlanTree key={i} node={child} />)}
    </div>
  );
}