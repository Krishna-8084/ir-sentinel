import { useState, useId } from 'react'
import { glossary } from '../data/glossary'

// Turns glossary words inside a sentence into buttons that explain them.
const terms = Object.keys(glossary).sort((a, b) => b.length - a.length)
const escape = (t) => t.replace(/[.*+?^${}()|[\]\\&]/g, '\\$&')
const pattern = new RegExp(`(?<![\\w.\\\\-])(${terms.map(escape).join('|')})(s|es)?(?![\\w\\\\-]|\\.\\w)`, 'gi')
const lookup = Object.fromEntries(terms.map((t) => [t.toLowerCase(), t]))

function Term({ word, term }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <span className="relative inline-block" onMouseLeave={() => setOpen(false)}>
      <button type="button" className="cursor-help border-b border-dotted border-cyan/70" aria-expanded={open} aria-describedby={open ? id : undefined}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(!open) }} onMouseEnter={() => setOpen(true)}
        onBlur={() => setOpen(false)} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>{word}</button>
      {open && <span id={id} role="tooltip" className="no-print reveal absolute left-0 top-full z-30 w-64 max-w-[70vw] rounded-md border border-cyan/50 bg-raised p-3 text-left text-sm font-normal leading-snug text-ink shadow-xl"><b className="text-cyan">{term}</b>: {glossary[term]}</span>}
    </span>
  )
}

// Each term is explained the first time it appears in a sentence.
export default function Rich({ children }) {
  const text = String(children)
  const out = []
  const seen = new Set()
  let last = 0
  for (const m of text.matchAll(pattern)) {
    const term = lookup[m[1].toLowerCase()]
    if (seen.has(term)) continue
    seen.add(term)
    out.push(text.slice(last, m.index), <Term key={m.index} word={m[0]} term={term} />)
    last = m.index + m[0].length
  }
  out.push(text.slice(last))
  return <>{out}</>
}
