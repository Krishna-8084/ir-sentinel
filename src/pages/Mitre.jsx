import { useState } from 'react'
import { Link } from 'react-router-dom'
import { tactics, techniques } from '../data/mitre'
import { byId } from '../data/scenarios'
import { PageHeader, Panel, Hinglish } from '../components/ui'
import Rich from '../components/Rich'

export default function Mitre() {
  const [sel, setSel] = useState('T1059.001')
  const [scen, setScen] = useState('all')
  const t = techniques.find((x) => x.id === sel)
  return (
    <div>
      <PageHeader title="MITRE ATT&CK mapping">A tactic is the attacker’s goal (why). A technique is the method used to reach it (how). Choose a technique to read about it.</PageHeader>
      <label className="mb-4 block text-sm">Highlight a scenario{' '}
        <select value={scen} onChange={(e) => setScen(e.target.value)} className="ml-2 rounded-md border border-line bg-panel px-2 py-1">
          <option value="all">All scenarios</option>
          {['powershell', 'bruteforce', 'malware', 'phishing', 'exfil'].map((id) => <option key={id} value={id}>{byId(id).name}</option>)}
        </select>
      </label>
      <Panel key={sel} className="reveal mb-4 border-cyan/50!" aria-live="polite">
        <h2>{t.id}: {t.name}</h2><p className="text-sm text-mute">Tactic: {t.tactic}</p>
        <p className="mt-2"><Rich>{t.plain}</Rich></p><Hinglish>{t.hinglish}</Hinglish>
        <p className="mt-2"><b>How to spot it: </b><Rich>{t.spot}</Rich></p>
        <p className="mt-1"><b>How to reduce the risk: </b><Rich>{t.stop}</Rich></p>
        <p className="mt-2 text-sm">Seen in: {t.scenarios.map((id) => <Link key={id} to={`/scenarios/${id}`} className="mr-3 text-cyan underline">{byId(id).name}</Link>)}</p>
      </Panel>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tactics.map((tac) => (
          <div key={tac} className="rounded-lg border border-line bg-panel p-3">
            <h3 className="mb-2 text-sm">{tac}</h3>
            <div className="space-y-2">{techniques.filter((x) => x.tactic === tac).map((x) => (
              <button key={x.id} onClick={() => { setSel(x.id); window.scrollTo({ top: 0, behavior: 'smooth' }) }} aria-pressed={sel === x.id}
                className={`block w-full rounded-md border p-2 text-left text-sm transition-opacity ${sel === x.id ? 'border-cyan bg-cyan/15' : 'border-line bg-raised'} ${scen !== 'all' && !x.scenarios.includes(scen) ? 'opacity-30' : ''}`}>
                <span className="font-mono text-xs text-cyan">{x.id}</span><span className="block">{x.name}</span>
              </button>))}</div>
          </div>
        ))}
      </div>
      <p className="mt-3 max-w-3xl text-sm text-mute">Some techniques belong to more than one tactic; each is shown once, under the one that fits these cases. Tactic names follow ATT&CK version 19, which replaced “Defense Evasion” with “Stealth” and “Defense Impairment”. Older tools may still show the old name. T1041 applies here because the small amount of host data left over the attacker’s control channel.</p>
    </div>
  )
}
