import { Link } from 'react-router-dom'
import { Play } from 'lucide-react'
import { BarChart, Bar as RBar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LabelList } from 'recharts'
import { useProgress } from '../context/ProgressContext'
import { lifecycle } from '../data/lifecycle'
import { scenarios, byId } from '../data/scenarios'
import { steps } from '../data/simulation'
import { Panel, List, Hinglish, Severity, Bar, btn, btnGhost } from '../components/ui'
import ProcessTree from '../components/ProcessTree'
import Rich from '../components/Rich'

export default function Overview() {
  const p = useProgress()
  const data = ['Critical', 'High', 'Medium'].map((s) => ({ name: s, count: scenarios.filter((x) => x.severity === s).length }))
  const progress = [['Lifecycle stages studied', p.learned, lifecycle.length], ['Scenarios explored', p.explored, scenarios.length], ['Simulation steps completed', p.simDone, steps.length]]
  return (
    <div className="space-y-6">
      <header>
        <h1 className="sm:text-4xl!">Would you spot what is wrong here?</h1>
        <p className="mt-2 max-w-2xl text-mute">A finance employee opened an invoice. This is what the computer did next. Select each program to read it like a SOC analyst.</p>
      </header>
      <Panel>
        <ProcessTree />
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/simulation" className={btn}><Play size={16} />Investigate this incident</Link>
          <Link to="/learn" className={btnGhost}>Learn the basics first</Link>
        </div>
        <p className="mt-3 text-xs text-mute">Simulated training data.</p>
      </Panel>

      <Panel title="My lab case">
        <p className="mb-3 max-w-2xl">A real exercise in my own Wazuh lab: attack, detection, response and four investigated findings, with screenshots.</p>
        <Link to="/lab" className={btnGhost}>Read the lab case</Link>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="What is incident response?">
          <p><Rich>Incident response (IR) is the planned way an organisation finds, stops, removes and learns from a security attack.</Rich></p>
          <Hinglish>Jab cyber attack ho, toh bina ghabraye step-by-step usse sambhalna hi incident response hai.</Hinglish>
        </Panel>
        <Panel title="Why is it important?">
          <List items={['Limits damage and cost', 'Gets the business working again sooner', 'Keeps evidence usable', 'Helps meet legal reporting duties', 'Stops the same attack twice']} />
        </Panel>
        <Panel title="What does a SOC analyst do?">
          <List items={['Watches SIEM alerts', 'Does triage and investigates logs', 'Decides true or false positive', 'Contains threats or escalates them', 'Writes clear notes and reports']} />
        </Panel>
      </div>

      <Panel title="The incident response lifecycle">
        <ol className="grid gap-2 sm:grid-cols-2 xl:grid-cols-6">
          {lifecycle.map((s, i) => (
            <li key={s.id}><Link to={`/learn?stage=${s.id}`} className="block h-full border-t-4 bg-raised p-3 text-sm hover:brightness-125" style={{ borderColor: s.color }}><span className="text-mute">Stage {i + 1}</span><b className="block font-semibold">{s.name}</b></Link></li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-mute">Real incidents often loop back: new evidence during clean-up can send you to investigation again.</p>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title={`Your learning progress: ${p.overall}%`}>
          <div className="space-y-4">{progress.map(([label, v, t]) => <div key={label}><div className="mb-1 flex justify-between gap-2 text-sm"><span>{label}</span><span className="text-mute">{v} of {t}</span></div><Bar value={(v / t) * 100} label={label} /></div>)}</div>
        </Panel>
        <Panel title={`${scenarios.length} training scenarios`}>
          <div className="h-44" role="img" aria-label={data.map((d) => `${d.count} ${d.name}`).join(', ')}>
            <ResponsiveContainer>
              <BarChart data={data} margin={{ top: 18, left: -30 }}>
                <CartesianGrid stroke="#213253" vertical={false} />
                <XAxis dataKey="name" stroke="#93a5c4" fontSize={12} tickLine={false} />
                <YAxis allowDecimals={false} stroke="#93a5c4" fontSize={12} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#13203a' }} contentStyle={{ background: '#13203a', border: '1px solid #213253' }} itemStyle={{ color: '#e3ecfa' }} />
                <RBar dataKey="count" name="Scenarios" fill="#3987e5" radius={[4, 4, 0, 0]} maxBarSize={40} isAnimationActive={false}><LabelList dataKey="count" position="top" fill="#e3ecfa" fontSize={12} /></RBar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-mute">Scenarios by severity</p>
        </Panel>
        <Panel title="Recently explored">
          {p.recent.length === 0 ? <p className="text-mute">Nothing yet. <Link to="/scenarios" className="text-cyan underline">Open a scenario</Link> and it will appear here.</p> : (
            <ul className="space-y-2">{p.recent.slice(0, 4).map((r) => { const s = byId(r.id); return s && <li key={r.id}><Link to={`/scenarios/${s.id}`} className="flex items-center justify-between gap-2 rounded-md border border-line p-2 text-sm hover:border-cyan">{s.name}<Severity level={s.severity} /></Link></li> })}</ul>
          )}
        </Panel>
      </div>
    </div>
  )
}
