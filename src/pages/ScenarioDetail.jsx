import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { byId } from '../data/scenarios'
import { useProgress } from '../context/ProgressContext'
import { PageHeader, Panel, List, Hinglish, Severity, Code, btn, btnGhost } from '../components/ui'
import Rich from '../components/Rich'
import NotFound from './NotFound'

export default function ScenarioDetail() {
  const { id } = useParams()
  const s = byId(id)
  const { visit } = useProgress()
  const [revealed, setRevealed] = useState(false)
  useEffect(() => { if (s) { visit(s.id); setRevealed(false) } }, [id]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!s) return <NotFound />
  const facts = [['Organisation', s.org], ['Affected endpoint', s.host], ['User', s.user], ['Detection source', s.source]]
  return (
    <div className="space-y-4">
      <Link to="/scenarios" className="text-sm text-cyan underline">All scenarios</Link>
      <PageHeader title={s.name} />
      <Severity level={s.severity} />
      <Panel title="Incident overview"><p><Rich>{s.overview}</Rich></p><Hinglish>{s.hinglish}</Hinglish>
        <h3 className="mt-4">Organisation background</h3><p><Rich>{s.background}</Rich></p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">{facts.map(([k, v]) => <div key={k}><dt className="text-sm text-mute">{k}</dt><dd><Rich>{v}</Rich></dd></div>)}</dl>
      </Panel>
      <Panel title="Sample security alerts (simulated)"><ul className="space-y-2">{s.alerts.map((a) => <li key={a} className="rounded-md border border-warn/40 bg-warn/10 px-3 py-2 text-sm"><Rich>{a}</Rich></li>)}</ul></Panel>
      <Panel title="Sample log evidence (simulated)"><Code>{s.logs.join('\n')}</Code><p className="mt-2 text-sm text-mute">Each line is time first, then the system that recorded it, then what happened.</p></Panel>
      {!revealed ? (
        <Panel title="Your turn"><p className="mb-3">Read the alerts and logs. What do you think happened, and what would you do first?</p><button className={btn} onClick={() => setRevealed(true)}>Show findings and response</button></Panel>
      ) : (
        <div className="reveal space-y-4">
          <Panel title="Investigation findings"><List items={s.findings} /></Panel>
          <Panel title="Root cause"><p><Rich>{s.rootCause}</Rich></p></Panel>
          <Panel title="Response actions"><List items={s.actions} /></Panel>
          <Panel title="Final resolution" className="border-ok/50!"><p><Rich>{s.resolution}</Rich></p></Panel>
          <div className="flex flex-wrap gap-3">
            {s.simulation && <Link to="/simulation" className={btn}>Run full simulation</Link>}
            <Link to={`/playbooks?p=${s.playbook}`} className={btnGhost}>Open playbook</Link>
            <Link to={`/report?id=${s.id}`} className={btnGhost}>View incident report</Link>
          </div>
        </div>
      )}
    </div>
  )
}
