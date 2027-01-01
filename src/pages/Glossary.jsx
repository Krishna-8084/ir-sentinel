import { useState } from 'react'
import { glossary } from '../data/glossary'
import { PageHeader } from '../components/ui'

export default function Glossary() {
  const [q, setQ] = useState('')
  const list = Object.entries(glossary).filter(([k, v]) => (k + v).toLowerCase().includes(q.toLowerCase())).sort((a, b) => a[0].localeCompare(b[0]))
  return (
    <div>
      <PageHeader title="Glossary">Every term used in the lessons, in simple English.</PageHeader>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search terms" aria-label="Search terms" className="mb-4 w-full max-w-sm rounded-md border border-line bg-panel px-3 py-2" />
      {list.length === 0 ? <p className="text-mute">No term matches “{q}”. Try a shorter word.</p> : <dl className="divide-y divide-line">{list.map(([k, v]) => <div key={k} className="py-3 sm:grid sm:grid-cols-[14rem_1fr]"><dt className="font-medium text-cyan">{k}</dt><dd className="max-w-2xl">{v}</dd></div>)}</dl>}
    </div>
  )
}
