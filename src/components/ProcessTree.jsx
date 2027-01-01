import { useState } from 'react'
import { CornerDownRight, AlertTriangle } from 'lucide-react'
import { processTree } from '../data/evidence'
import Rich from './Rich'

export default function ProcessTree() {
  const [sel, setSel] = useState('ps')
  const node = processTree.find((n) => n.id === sel)
  return (
    <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
      <ol className="space-y-2">
        {processTree.map((n) => (
          <li key={n.id} style={{ paddingLeft: n.depth * 20 }} className="flex items-center gap-2">
            {n.depth > 0 && <CornerDownRight size={16} className={n.bad ? 'text-bad' : 'text-mute'} />}
            <button onClick={() => setSel(n.id)} aria-pressed={sel === n.id}
              className={`flex items-center gap-2 rounded-md border px-3 py-2 font-mono text-sm ${n.bad ? 'border-bad/70 bg-bad/10' : 'border-line bg-raised'} ${sel === n.id ? 'ring-2 ring-cyan' : ''}`}>
              {n.bad && <AlertTriangle size={14} className="text-bad" aria-label="Suspicious" />}{n.name}
            </button>
          </li>
        ))}
      </ol>
      <div key={sel} className="reveal min-w-0 rounded-md border border-line bg-bg p-3" aria-live="polite">
        <p className="font-mono text-xs text-mute">PID (process number) {node.pid}, started by {node.ppid}</p>
        <p className="mt-2 break-all font-mono text-xs text-cyan">{node.cmd}</p>
        <p className="mt-3 text-sm"><Rich>{node.explain}</Rich></p>
      </div>
    </div>
  )
}
