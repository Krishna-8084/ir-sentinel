import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useProgress } from '../context/ProgressContext'
import { scenarios } from '../data/scenarios'
import { PageHeader, Severity } from '../components/ui'
import Rich from '../components/Rich'

export default function Scenarios() {
  const [filter, setFilter] = useState('All')
  const { recent } = useProgress()
  const list = scenarios.filter((s) => filter === 'All' || s.severity === filter)
  return (
    <div>
      <PageHeader title="Incident scenarios">Five fictional cases. Each shows the alerts, the logs, what was found and how it was resolved.</PageHeader>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter by severity">
        {['All', 'Critical', 'High', 'Medium'].map((f) => <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={`rounded-md border px-3 py-1 text-sm ${filter === f ? 'border-cyan bg-cyan/15 text-cyan' : 'border-line'}`}>{f}</button>)}
      </div>
      <ul className="divide-y divide-line rounded-lg border border-line bg-panel">
        {list.map((s) => (
          <li key={s.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
            <span className="grid size-10 shrink-0 place-items-center rounded-md bg-raised font-semibold text-cyan">{s.code}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><h2><Link className="hover:text-cyan" to={`/scenarios/${s.id}`}>{s.name}</Link></h2><Severity level={s.severity} />{recent.some((r) => r.id === s.id) && <span className="text-xs text-ok">Explored</span>}</div>
              <p className="mt-1 max-w-2xl text-sm"><Rich>{s.overview}</Rich></p>
              <p className="mt-1 text-sm text-mute">{s.org}, detected by {s.source}</p>
              <div className="mt-2 flex gap-4 text-sm text-cyan"><Link className="underline" to={`/scenarios/${s.id}`}>Study case</Link>{s.simulation && <Link className="underline" to="/simulation">Run full simulation</Link>}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
