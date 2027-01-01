import { createContext, useContext, useEffect, useState } from 'react'
import { steps, itemCount } from '../data/simulation'
import { lifecycle } from '../data/lifecycle'
import { scenarios } from '../data/scenarios'

const Ctx = createContext(null)
const KEY = 'ir-sentinel-progress'
const empty = { checks: {}, stages: {}, recent: [], verdict: null, hinglish: true }

// Saving is a convenience only: if storage is blocked, the app still works.
const load = () => { try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY)) } } catch { return empty } }

export function ProgressProvider({ children }) {
  const [state, setState] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ } }, [state])

  const toggle = (key) => setState((s) => ({ ...s, checks: { ...s.checks, [key]: !s.checks[key] } }))
  const markStage = (id) => setState((s) => ({ ...s, stages: { ...s.stages, [id]: true } }))
  const visit = (id) => setState((s) => (s.recent[0]?.id === id ? s : { ...s, recent: [{ id, at: Date.now() }, ...s.recent.filter((r) => r.id !== id)] }))
  const setVerdict = (verdict) => setState((s) => ({ ...s, verdict }))
  const toggleHinglish = () => setState((s) => ({ ...s, hinglish: !s.hinglish }))
  const resetSimulation = () => setState((s) => ({ ...s, verdict: null, checks: Object.fromEntries(Object.entries(s.checks).filter(([k]) => !k.startsWith('sim:'))) }))

  const stepDone = (step) => {
    const ticked = step.checklist.filter((_, i) => state.checks[`sim:${step.id}:c${i}`]).length
      + (step.actions ?? []).filter((_, i) => state.checks[`sim:${step.id}:a${i}`]).length
    const verdictOk = !step.verdict || step.verdict.options[state.verdict]?.correct
    return { ticked, total: itemCount(step), complete: ticked === itemCount(step) && !!verdictOk }
  }
  const simDone = steps.filter((s) => stepDone(s).complete).length
  const learned = lifecycle.filter((s) => state.stages[s.id]).length
  const explored = scenarios.filter((s) => state.recent.some((r) => r.id === s.id)).length
  const overall = Math.round(((simDone + learned + explored) / (steps.length + lifecycle.length + scenarios.length)) * 100)

  return <Ctx.Provider value={{ ...state, toggle, markStage, visit, setVerdict, toggleHinglish, resetSimulation, stepDone, simDone, learned, explored, overall }}>{children}</Ctx.Provider>
}
export const useProgress = () => useContext(Ctx)
