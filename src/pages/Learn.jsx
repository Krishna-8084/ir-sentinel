import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, ArrowRight, ArrowLeft } from 'lucide-react'
import { lifecycle, distinctions } from '../data/lifecycle'
import { useProgress } from '../context/ProgressContext'
import { PageHeader, Panel, List, Hinglish, btn, btnGhost } from '../components/ui'
import Rich from '../components/Rich'

export default function Learn() {
  const [params, setParams] = useSearchParams()
  const { stages, markStage } = useProgress()
  const i = Math.max(0, lifecycle.findIndex((s) => s.id === params.get('stage')))
  const s = lifecycle[i]
  const go = (n) => setParams({ stage: lifecycle[n].id })
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const Block = ({ title, children }) => <div><h3 className="mb-1 text-cyan">{title}</h3>{children}</div>
  return (
    <div>
      <PageHeader title="The incident response lifecycle">Six stages, from preparation to lessons learned. Choose a stage, read it, then mark it as studied. Dotted words explain themselves when you tap them.</PageHeader>

      <ol className="mb-4 flex overflow-x-auto pb-2" aria-label="Lifecycle timeline">
        {lifecycle.map((x, n) => (
          <li key={x.id} className="min-w-28 flex-1">
            <button onClick={() => go(n)} aria-current={n === i ? 'step' : undefined} className="w-full text-left">
              <span className="flex items-center">
                <span className="grid size-9 shrink-0 place-items-center rounded-full border-2 font-semibold" style={{ borderColor: x.color, background: n === i ? x.color : 'transparent', color: n === i ? '#060b16' : x.color }}>{stages[x.id] ? <Check size={18} aria-label="studied" /> : n + 1}</span>
                {n < 5 && <span className="h-0.5 flex-1 bg-line" />}
              </span>
              <span className={`mt-2 block pr-2 text-sm ${n === i ? 'font-semibold' : 'text-mute'}`}>{x.name}</span>
            </button>
          </li>
        ))}
      </ol>

      <Panel key={s.id} className="reveal">
        <h2 className="text-xl!">Stage {i + 1}: {s.name}</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          <Block title="Definition"><p><Rich>{s.definition}</Rich></p></Block>
          <Block title="Easy explanation"><p><Rich>{s.easy}</Rich></p><Hinglish>{s.hinglish}</Hinglish></Block>
          <Block title="Why it matters"><p><Rich>{s.why}</Rich></p></Block>
          <Block title="What the SOC analyst does"><List items={s.analyst} /></Block>
          <Block title="Tools used"><List items={s.tools} /></Block>
          <Block title="Practical example"><p><Rich>{s.example}</Rich></p></Block>
          <Block title="Expected outcome"><p><Rich>{s.outcome}</Rich></p></Block>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button className={btn} onClick={() => markStage(s.id)} disabled={stages[s.id]}><Check size={16} />{stages[s.id] ? 'Studied' : 'Mark as studied'}</button>
          <button className={btnGhost} onClick={() => go(i - 1)} disabled={i === 0}><ArrowLeft size={16} />Previous</button>
          <button className={btnGhost} onClick={() => go(i + 1)} disabled={i === 5}>Next stage<ArrowRight size={16} /></button>
        </div>
      </Panel>

      <p className="mt-3 max-w-3xl text-sm text-mute">These six stages combine the widely taught SANS and NIST models. NIST’s newer guidance (SP 800-61 Revision 3, 2025) arranges the same work under its Cybersecurity Framework functions.</p>

      <h2 className="mb-3 mt-10 text-xl!">Five pairs beginners mix up</h2>
      <div className="space-y-3">
        {distinctions.map((d) => (
          <Panel key={d.a}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><h3 className="text-cyan">{d.a}</h3><p><Rich>{d.aText}</Rich></p></div>
              <div><h3 className="text-warn">{d.b}</h3><p><Rich>{d.bText}</Rich></p></div>
            </div>
            <p className="mt-3 text-sm text-mute"><b>Example: </b><Rich>{d.example}</Rich></p>
            <Hinglish>{d.hinglish}</Hinglish>
          </Panel>
        ))}
      </div>
    </div>
  )
}
