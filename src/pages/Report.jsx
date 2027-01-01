import { useSearchParams } from 'react-router-dom'
import { Printer } from 'lucide-react'
import { scenarios, byId } from '../data/scenarios'
import { steps, summary } from '../data/simulation'
import { timeline, hashes } from '../data/evidence'
import { useProgress } from '../context/ProgressContext'
import { PageHeader, Table, btn } from '../components/ui'

const extra = {
  bruteforce: { containment: ['End the VPN session', 'Disable the account', 'Block 198.51.100.77'], recovery: ['Reset password, enable MFA, re-enable account', 'Monitor sign-ins for 7 days'], lessons: ['MFA must cover all remote access', 'Lockout rules should slow repeated guessing'] },
  malware: { containment: ['Isolate RECEPTION-PC-04', 'Quarantine the file by hash', 'Block the domain and 203.0.113.190'], recovery: ['Reimage the PC', 'Reset credentials and monitor'], lessons: ['Users should not be able to install unapproved software', 'LSASS protection worked'] },
  phishing: { containment: ['Revoke sessions and reset password', 'Block sender domain and URL', 'Purge the email'], recovery: ['Restore access with MFA', 'Monitor the mailbox'], lessons: ['A quick user report limited the damage', 'MFA must be required for email'] },
  exfil: { containment: ['Isolate DESIGN-WS-11', 'Suspend the account', 'Block the storage site'], recovery: ['Restore access only after approval', 'Monitor confidential folders'], lessons: ['Block unapproved cloud storage', 'Alert on archives of confidential folders'] },
}

const Sec = ({ title, children }) => <section className="mt-5"><h2 className="mb-2 border-b border-line pb-1">{title}</h2>{children}</section>
const Ul = ({ items }) => <ul className="list-disc pl-5">{items.map((t) => <li key={t}>{t}</li>)}</ul>

export default function Report() {
  const [params, setParams] = useSearchParams()
  const s = byId(params.get('id')) ?? scenarios[0]
  const { checks, simDone } = useProgress()
  const sim = s.id === 'powershell'
  const status = (stepId) => {
    const st = steps.find((x) => x.id === stepId)
    const rows = st.actions ? st.actions.map(([l], i) => [l, `sim:${st.id}:a${i}`]) : st.checklist.map((l, i) => [l, `sim:${st.id}:c${i}`])
    return <Table head={['Action', 'Status']} rows={rows.map(([l, k]) => [l, checks[k] ? 'Completed' : 'Pending'])} />
  }
  const x = extra[s.id]
  return (
    <div>
      <div className="no-print">
        <PageHeader title="Incident report">Choose a case, then print it or save it as a PDF from the print window.</PageHeader>
        <div className="mb-4 flex flex-wrap gap-3">
          <select aria-label="Choose incident" value={s.id} onChange={(e) => setParams({ id: e.target.value })} className="w-full min-w-0 rounded-md border border-line bg-panel px-3 py-2 sm:w-auto">{scenarios.map((c) => <option key={c.id} value={c.id}>{c.incidentId}: {c.name}</option>)}</select>
          <button className={btn} onClick={() => window.print()}><Printer size={16} />Print / Save as PDF</button>
        </div>
        {window.self !== window.top && <p className="mb-4 max-w-2xl text-sm text-warn">You are viewing an embedded preview, where the browser may block printing. If nothing happens, open the downloaded HTML file or run the project, then print.</p>}
      </div>
      <article id="report" className="break-words rounded-lg border border-line bg-panel p-5 sm:p-8">
        <p className="text-sm text-warn">Training report. All names, logs and addresses are fictional.</p>
        <h1 className="mt-1">Incident report: {s.name}</h1>
        <div className="mt-3"><Table head={['Field', 'Value']} rows={[['Incident ID', s.incidentId], ['Severity', s.severity], ['Date', s.date], ['Organisation', s.org], ['Affected endpoint', s.host], ['User', s.user], ['Detection source', s.source], ['Status', sim ? (simDone === steps.length ? 'Closed (simulation completed)' : `Open (${simDone} of ${steps.length} simulation steps completed)`) : 'Closed (case study)']]} /></div>
        <Sec title="Description"><p>{s.overview}</p></Sec>
        <Sec title="Timeline"><Table head={['Time (IST)', 'Event']} rows={sim ? timeline.map((t) => [t.time, `${t.title}: ${t.detail}`]) : s.logs.map((l) => [l.slice(0, 8), l.slice(9)])} /></Sec>
        <Sec title="Investigation findings"><Ul items={s.findings} /></Sec>
        <Sec title="Evidence">{sim ? <><Ul items={s.logs} /><div className="mt-2"><Table head={['File', 'SHA-256 (simulated)']} rows={hashes.map((h) => [h.file, <span className="break-all font-mono text-xs">{h.sha256}</span>])} /></div></> : <Ul items={[...s.alerts, ...s.logs]} />}</Sec>
        <Sec title="Root cause"><p>{sim ? summary.rootCause : s.rootCause}</p></Sec>
        {sim && <Sec title="Impact"><p>{summary.impact}</p></Sec>}
        <Sec title="Containment actions">{sim ? status('containment') : <Ul items={x.containment} />}</Sec>
        {sim && <Sec title="Eradication actions">{status('eradication')}</Sec>}
        <Sec title="Recovery actions">{sim ? status('recovery') : <Ul items={x.recovery} />}</Sec>
        <Sec title="Lessons learned"><Ul items={sim ? summary.lessons : x.lessons} /></Sec>
        {sim && <Sec title="Recommendations"><Ul items={summary.recommendations} /></Sec>}
        <p className="mt-8">Prepared by: ______________________&nbsp;&nbsp; Reviewed by: ______________________</p>
      </article>
    </div>
  )
}
