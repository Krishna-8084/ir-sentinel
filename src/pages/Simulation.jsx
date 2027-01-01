import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ArrowRight, ArrowLeft, RotateCcw } from 'lucide-react'
import { steps, summary } from '../data/simulation'
import { ENCODED, DECODED } from '../data/evidence'
import { useProgress } from '../context/ProgressContext'
import { PageHeader, Panel, List, Hinglish, Severity, Code, CheckItem, Bar, btn, btnGhost } from '../components/ui'
import ProcessTree from '../components/ProcessTree'
import Rich from '../components/Rich'

function Decoder() {
  const [show, setShow] = useState(false)
  return (
    <Panel title="Decode the command">
      <p className="mb-2 text-sm"><Rich>Base64 is only a disguise. Decoding turns it back into text. It does not run anything.</Rich></p>
      <Code><span className="whitespace-pre-wrap break-all">{ENCODED}</span></Code>
      <button className={`${btnGhost} mt-3`} onClick={() => setShow(!show)}>{show ? 'Hide decoded text' : 'Decode'}</button>
      {show && <div className="reveal mt-3"><Code>{DECODED}</Code><p className="mt-2 text-sm">Meaning: fetch a script from 203.0.113.45 and run it straight away. “IEX” runs whatever text it is given. “hxxp” is written on purpose so the link cannot be clicked.</p></div>}
    </Panel>
  )
}

export default function Simulation() {
  const p = useProgress()
  const [i, setI] = useState(() => Math.max(0, steps.findIndex((s) => !p.stepDone(s).complete)))
  const step = steps[i]
  const status = p.stepDone(step)
  const picked = step.verdict?.options[p.verdict]
  const go = (n) => { setI(n); window.scrollTo({ top: 0 }) }
  return (
    <div className="space-y-4">
      <PageHeader title="Simulation: suspicious PowerShell execution">ABC Technologies, host FINANCE-PC-01, user Rahul, detected by Wazuh SIEM. All data is simulated.</PageHeader>
      <div className="flex flex-wrap items-center gap-3"><Severity level="High" /><span className="text-sm text-mute">{p.simDone} of {steps.length} steps completed</span>
        <button onClick={() => { p.resetSimulation(); go(0) }} className="ml-auto flex items-center gap-1 text-sm text-mute hover:text-ink"><RotateCcw size={14} />Restart simulation</button></div>
      <Bar value={(p.simDone / steps.length) * 100} label="Simulation progress" color="var(--color-ok)" />

      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {steps.map((s, n) => { const st = p.stepDone(s); return (
          <li key={s.id}><button onClick={() => go(n)} aria-current={n === i ? 'step' : undefined} className={`h-full w-full border-t-4 p-3 text-left text-sm ${n === i ? 'bg-raised ring-1 ring-cyan' : 'bg-panel'}`} style={{ borderColor: s.color }}>
            <span className="flex justify-between text-mute">Step {n + 1}{st.complete ? <Check size={16} className="text-ok" aria-label="completed" /> : <span>{st.ticked}/{st.total}</span>}</span>
            <b className="font-semibold">{s.name}</b></button></li>) })}
      </ol>

      <div key={step.id} className="reveal space-y-4">
        <div className="grid gap-4 lg:grid-cols-3">
          <Panel title="What happened?"><p><Rich>{step.what}</Rich></p></Panel>
          <Panel title="Why is it important?"><p><Rich>{step.why}</Rich></p><Hinglish>{step.hinglish}</Hinglish></Panel>
          <Panel title="What should the SOC analyst do?"><List items={step.todo} /></Panel>
        </div>

        {step.id === 'investigation' && <Panel title="Process chain"><ProcessTree /></Panel>}

        <Panel title="Example evidence">
          <div className="space-y-3">{step.evidence.map((e) => <div key={e.title}><h3 className="mb-1 text-sm text-mute"><Rich>{e.title}</Rich></h3><Code>{e.body}</Code></div>)}</div>
          {step.points && <dl className="mt-4 grid gap-2 sm:grid-cols-2">{step.points.map(([k, v]) => <div key={k} className="rounded-md bg-raised p-3"><dt className="font-mono text-sm text-cyan">{k}</dt><dd className="text-sm"><Rich>{v}</Rich></dd></div>)}</dl>}
        </Panel>

        {step.id === 'investigation' && <Decoder />}

        {step.verdict && (
          <Panel title={step.verdict.question}>
            <div className="flex flex-wrap gap-2">{step.verdict.options.map((o, n) => <button key={o.label} onClick={() => p.setVerdict(n)} aria-pressed={p.verdict === n} className={p.verdict === n ? (o.correct ? `${btnGhost} border-ok! bg-ok/15` : `${btnGhost} border-bad! bg-bad/15`) : btnGhost}>{o.label}</button>)}</div>
            {picked && <p role="status" className={`mt-3 ${picked.correct ? 'text-ok' : 'text-bad'}`}>{picked.feedback}</p>}
          </Panel>
        )}

        {step.actions && (
          <Panel title="Response actions">
            <p className="mb-3 text-sm text-mute">Select an action to mark it completed. They are listed in the recommended order.</p>
            <div className="space-y-2">{step.actions.map(([label, hint], n) => <CheckItem key={label} id={`sim:${step.id}:a${n}`} label={label} hint={hint} />)}</div>
          </Panel>
        )}

        {step.id === 'post' && (
          <Panel title="Final incident summary">
            <h3>Root cause</h3><p><Rich>{summary.rootCause}</Rich></p>
            <h3 className="mt-3">Impact</h3><p><Rich>{summary.impact}</Rich></p>
            <h3 className="mt-3">Actions you recorded</h3>
            {steps.slice(2, 5).map((s) => { const done = (s.actions ? s.actions.map(([l], n) => [l, `sim:${s.id}:a${n}`]) : s.checklist.map((l, n) => [l, `sim:${s.id}:c${n}`])).filter(([, k]) => p.checks[k]); return (
              <div key={s.id} className="mt-2"><b className="text-sm text-mute">{s.name}</b>{done.length ? <List items={done.map(([l]) => l)} /> : <p className="text-sm text-warn">Nothing marked complete yet.</p>}</div>) })}
            <h3 className="mt-3">Recommendations</h3><List items={summary.recommendations} />
            <Link to="/report?id=powershell" className={`${btn} mt-4`}>Open the printable report</Link>
          </Panel>
        )}

        <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
          <Panel title="Completion checklist">
            <div className="space-y-2">{step.checklist.map((c, n) => <CheckItem key={c} id={`sim:${step.id}:c${n}`} label={c} />)}</div>
          </Panel>
          <Panel title="Tools used"><List items={step.tools} /></Panel>
        </div>

        <p role="status" className={status.complete ? 'text-ok' : 'text-mute'}>{status.complete ? `Step ${i + 1} completed.` : `To complete this step, tick every item${step.verdict ? ' and choose the correct verdict' : ''}.`}</p>
        {p.simDone === steps.length && <Panel className="border-ok! bg-ok/10!"><h2>Simulation complete</h2><p>You took this incident from first alert to closure.</p></Panel>}
        <div className="flex gap-3">
          <button className={btnGhost} disabled={i === 0} onClick={() => go(i - 1)}><ArrowLeft size={16} />Previous</button>
          <button className={btn} disabled={i === steps.length - 1} onClick={() => go(i + 1)}>Next step<ArrowRight size={16} /></button>
        </div>
      </div>
    </div>
  )
}
