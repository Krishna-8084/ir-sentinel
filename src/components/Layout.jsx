import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, GraduationCap, Siren, PlayCircle, Search, Grid3x3, ClipboardList, FileText, BookOpen, ShieldCheck, FlaskConical, Menu, X, Languages } from 'lucide-react'
import { useProgress } from '../context/ProgressContext'
import { Bar } from './ui'

const nav = [
  ['/', 'Overview', LayoutDashboard], ['/learn', 'Learn IR', GraduationCap], ['/scenarios', 'Scenarios', Siren],
  ['/simulation', 'Simulation', PlayCircle], ['/workspace', 'Investigation', Search], ['/mitre', 'MITRE ATT&CK', Grid3x3],
  ['/playbooks', 'Playbooks', ClipboardList], ['/report', 'Incident report', FileText], ['/lab', 'My lab case', FlaskConical], ['/glossary', 'Glossary', BookOpen],
]

export default function Layout({ children }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { overall, hinglish, toggleHinglish } = useProgress()
  useEffect(() => setOpen(false), [pathname])
  return (
    <div className="min-h-screen lg:pl-60">
      <header className="no-print sticky top-0 z-20 flex items-center justify-between border-b border-line bg-bg px-4 py-3 lg:hidden">
        <span className="font-semibold">IR Sentinel</span>
        <button onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>{open ? <X /> : <Menu />}</button>
      </header>
      <aside className={`no-print fixed bottom-0 left-0 top-[53px] z-20 w-60 flex-col overflow-y-auto border-r border-line bg-panel p-3 lg:top-0 lg:flex ${open ? 'flex' : 'hidden'}`}>
        <div className="mb-5 hidden items-center gap-2 px-2 pt-2 lg:flex">
          <ShieldCheck className="text-cyan" />
          <span className="leading-tight"><b className="block font-semibold">IR Sentinel</b><span className="text-xs text-mute">Incident response training</span></span>
        </div>
        <nav className="space-y-1">
          {nav.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm ${isActive ? 'bg-cyan/15 font-medium text-cyan' : 'text-mute hover:bg-raised hover:text-ink'}`}>
              <Icon size={17} />{label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-3 pt-6">
          <button onClick={toggleHinglish} aria-pressed={hinglish} className="flex w-full items-center gap-2 rounded-md border border-line px-3 py-2 text-sm hover:border-cyan">
            <Languages size={16} className={hinglish ? 'text-ok' : 'text-mute'} /> Hinglish notes: {hinglish ? 'on' : 'off'}
          </button>
          <div className="px-1 text-xs text-mute"><div className="mb-1 flex justify-between"><span>Your progress</span><span>{overall}%</span></div><Bar value={overall} label="Overall progress" /></div>
          <p className="px-1 text-xs text-mute">Scenarios use fictional data; “My lab case” is from a home lab. Nothing here is a live detection.</p>
        </div>
      </aside>
      <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  )
}
