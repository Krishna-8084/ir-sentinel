import { useSearchParams } from 'react-router-dom'
import { playbooks } from '../data/playbooks'
import { useProgress } from '../context/ProgressContext'
import { PageHeader, Panel, CheckItem, Bar } from '../components/ui'
import Rich from '../components/Rich'

export default function Playbooks() {
  const [params, setParams] = useSearchParams()
  const key = playbooks[params.get('p')] ? params.get('p') : 'powershell'
  const pb = playbooks[key]
  const { checks } = useProgress()
  const ids = pb.phases.flatMap((ph) => ph.items.map((_, i) => `pb:${key}:${ph.name}:${i}`))
  const done = ids.filter((id) => checks[id]).length
  return (
    <div>
      <PageHeader title="Response playbooks">A playbook tells you what to do, in order, so nothing is forgotten under pressure. Tick actions as you complete them.</PageHeader>
      <div className="mb-4 flex flex-wrap gap-2">{Object.entries(playbooks).map(([k, v]) => <button key={k} onClick={() => setParams({ p: k })} aria-pressed={k === key} className={`rounded-md border px-3 py-1.5 text-sm ${k === key ? 'border-cyan bg-cyan/15 text-cyan' : 'border-line'}`}>{v.name}</button>)}</div>
      <p className="mb-1"><b>Start this playbook when: </b><Rich>{pb.trigger}</Rich></p>
      <p className="mb-2 text-sm text-mute">{done} of {ids.length} actions completed</p>
      <Bar value={(done / ids.length) * 100} label="Playbook progress" color="var(--color-ok)" />
      <div className="mt-4 space-y-3">
        {pb.phases.map((ph) => (
          <Panel key={ph.name} title={ph.name}>
            <div className="space-y-2">{ph.items.map((item, i) => <CheckItem key={key + item} id={`pb:${key}:${ph.name}:${i}`} label={<Rich>{item}</Rich>} />)}</div>
          </Panel>
        ))}
      </div>
    </div>
  )
}
