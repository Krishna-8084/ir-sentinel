import { useState } from 'react'
import { Plus, Minus } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { timeline, network, hashes } from '../data/evidence'
import { PageHeader, Panel, Table, Severity, btnGhost } from '../components/ui'
import ProcessTree from '../components/ProcessTree'
import Rich from '../components/Rich'

const dot = { high: 'bg-bad', medium: 'bg-warn', info: 'bg-cyan', good: 'bg-ok' }
const evidenceItems = [
  ['alert', 'Wazuh alert, rule 100201', true], ['sysmon', 'Sysmon process and network events', true], ['ps', 'PowerShell 4104 script block', true],
  ['email', 'Original email with headers', true], ['mem', 'Memory image of FINANCE-PC-01', true], ['task', 'Exported scheduled task', true],
  ['wall', 'Screenshot of Rahul’s desktop wallpaper', false], ['print', 'Office printer page count', false],
]

export default function Workspace() {
  const [tab, setTab] = useState('Alert')
  const [bag, setBag] = useState([])
  const toggle = (id) => setBag((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id]))
  const facts = [['Alert', 'Office application spawned PowerShell'], ['Ticket', 'IRS-2026-0142'], ['Time', '2026-12-22 10:16:04 IST'], ['Hostname', 'FINANCE-PC-01'], ['Username', 'ABCTECH\\rahul'], ['Source IP', '10.20.4.15 (the laptop)'], ['Destination IP', '203.0.113.45 (unknown server)'], ['Detection', 'Wazuh rule 100201, level 12']]
  const tabs = ['Alert', 'Timeline', 'Processes', 'Files', 'Network', 'Evidence']
  return (
    <div>
      <PageHeader title="Investigation workspace">One case, every angle. Everything here is simulated data for incident IRS-2026-0142.</PageHeader>
      <div role="tablist" className="mb-4 flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm ${tab === t ? 'border-cyan text-cyan' : 'border-transparent text-mute'}`}>{t}{t === 'Evidence' && ` (${bag.length})`}</button>)}
      </div>

      {tab === 'Alert' && <Panel title="Alert details"><div className="mb-4"><Severity level="High" /></div><dl className="grid gap-3 sm:grid-cols-2">{facts.map(([k, v]) => <div key={k} className="rounded-md bg-raised p-3"><dt className="text-sm text-mute"><Rich>{k}</Rich></dt><dd className="font-mono text-sm">{v}</dd></div>)}</dl></Panel>}

      {tab === 'Timeline' && <Panel title="Event timeline (IST, 22 December 2026)"><ol className="ml-2 border-l border-line">{timeline.map((e) => <li key={e.time} className="relative pb-4 pl-6"><span className={`absolute -left-[6px] top-2 size-3 rounded-full ${dot[e.level]}`} /><span className="font-mono text-xs text-mute">{e.time}</span><h3>{e.title}</h3><p className="text-sm text-mute"><Rich>{e.detail}</Rich></p></li>)}</ol></Panel>}

      {tab === 'Processes' && <Panel title="Process information"><ProcessTree /></Panel>}

      {tab === 'Files' && <Panel title="File hashes"><p className="mb-3 text-sm"><Rich>A file hash lets you search for the same file on other machines. These SHA-256 values are made up and will match nothing online.</Rich></p><Table head={['File', 'SHA-256', 'Verdict', 'Note']} rows={hashes.map((h) => [h.file, <span className="break-all font-mono text-xs">{h.sha256}</span>, h.verdict, h.note])} /></Panel>}

      {tab === 'Network' && (
        <div className="space-y-4">
          <Panel title="Data moved per connection (KB)">
            <div className="h-56">
              <ResponsiveContainer>
                <BarChart data={network} margin={{ left: -20 }}>
                  <CartesianGrid stroke="#213253" vertical={false} />
                  <XAxis dataKey="time" stroke="#93a5c4" fontSize={11} tickLine={false} />
                  <YAxis stroke="#93a5c4" fontSize={11} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#13203a' }} contentStyle={{ background: '#13203a', border: '1px solid #213253' }} itemStyle={{ color: '#e3ecfa' }} formatter={(v, _, x) => [`${v} KB (${x.payload.dir})`, x.payload.note]} />
                  <Bar dataKey="kb" fill="#3987e5" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-sm"><Rich>The first bar is the script coming in. The small, evenly spaced transfers afterwards are a beacon.</Rich></p>
          </Panel>
          <Panel title="Network activity"><Table mono head={['Time', 'Source IP', 'Destination IP', 'Protocol', 'KB', 'Direction', 'Note']} rows={network.map((n) => [n.time, n.src, n.dst, n.proto, n.kb, n.dir, n.note])} /></Panel>
        </div>
      )}

      {tab === 'Evidence' && (
        <Panel title="Evidence collection">
          <p className="mb-3 text-sm">Add only what helps prove what happened. For each item, a real analyst also records who collected it and when (chain of custody, the history of who handled it).</p>
          <ul className="space-y-2">{evidenceItems.map(([id, label, useful]) => { const on = bag.includes(id); return (
            <li key={id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line p-3">
              <span><Rich>{label}</Rich>{on && <span className={`block text-sm ${useful ? 'text-ok' : 'text-warn'}`}>{useful ? 'Collected. Relevant to this case.' : 'Collected, but it tells you nothing about this attack.'}</span>}</span>
              <button className={btnGhost} onClick={() => toggle(id)}>{on ? <><Minus size={14} />Remove</> : <><Plus size={14} />Collect</>}</button>
            </li>) })}</ul>
          <p className="mt-3 text-mute" role="status">{evidenceItems.filter(([id, , u]) => u && bag.includes(id)).length} of 6 relevant items collected</p>
        </Panel>
      )}
    </div>
  )
}
