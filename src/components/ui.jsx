import { Check, Languages } from 'lucide-react'
import { useProgress } from '../context/ProgressContext'
import Rich from './Rich'

export const Panel = ({ title, children, className = '', ...rest }) => (
  <section className={`rounded-lg border border-line bg-panel p-4 sm:p-5 ${className}`} {...rest}>
    {title && <h2 className="mb-3">{title}</h2>}
    {children}
  </section>
)

export const PageHeader = ({ title, children }) => (
  <header className="mb-6">
    <h1>{title}</h1>
    {children && <p className="mt-2 max-w-2xl text-mute"><Rich>{children}</Rich></p>}
  </header>
)

const sev = { Critical: 'border-bad bg-bad/15 text-bad', High: 'border-warn bg-warn/15 text-warn', Medium: 'border-cyan bg-cyan/10 text-cyan' }
export const Severity = ({ level }) => <span className={`inline-block shrink-0 rounded border px-2 py-0.5 text-xs font-medium ${sev[level]}`}>{level} severity</span>

export function Hinglish({ children }) {
  const { hinglish } = useProgress()
  if (!hinglish) return null
  return (
    <p className="my-3 flex max-w-2xl gap-2 rounded-r-md border-l-2 border-ok bg-ok/10 px-3 py-2 text-sm">
      <Languages size={16} className="mt-1 shrink-0 text-ok" aria-label="Hinglish explanation" />
      <span>{children}</span>
    </p>
  )
}

export const List = ({ items }) => (
  <ul className="list-disc space-y-1 pl-5 marker:text-cyan">{items.map((t) => <li key={t}><Rich>{t}</Rich></li>)}</ul>
)

export function CheckItem({ id, label, hint }) {
  const { checks, toggle } = useProgress()
  const on = !!checks[id]
  return (
    <label className={`flex cursor-pointer gap-3 rounded-md border px-3 py-2 transition-colors ${on ? 'border-ok/60 bg-ok/10' : 'border-line hover:border-cyan/60'}`}>
      <input type="checkbox" className="peer sr-only" checked={on} onChange={() => toggle(id)} />
      <span aria-hidden className={`mt-1 grid size-4 shrink-0 place-items-center rounded-sm border peer-focus-visible:ring-2 peer-focus-visible:ring-cyan ${on ? 'border-ok bg-ok text-bg' : 'border-mute'}`}>{on && <Check size={12} strokeWidth={4} />}</span>
      <span><span className="block">{label}</span>{hint && <span className="block text-sm text-mute">{hint}</span>}</span>
    </label>
  )
}

export const Bar = ({ value, label, color = 'var(--color-cyan)' }) => (
  <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-raised">
    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${value}%`, background: color }} />
  </div>
)

export const Code = ({ children }) => <pre className="overflow-x-auto rounded-md border border-line bg-bg p-3 font-mono text-[12.5px] leading-relaxed text-ink">{children}</pre>

export const Table = ({ head, rows, mono }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">
      <thead><tr>{head.map((h) => <th key={h} className="border-b border-line py-2 pr-4 font-medium text-mute">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={`border-b border-line/60 py-2 pr-4 align-top ${mono ? 'font-mono text-xs' : ''}`}>{c}</td>)}</tr>)}</tbody>
    </table>
  </div>
)

export const btn = 'inline-flex items-center gap-2 rounded-md bg-cyan px-4 py-2 font-medium text-bg hover:bg-cyan/85 disabled:opacity-40'
export const btnGhost = 'inline-flex items-center gap-2 rounded-md border border-line px-4 py-2 hover:border-cyan disabled:opacity-40'
