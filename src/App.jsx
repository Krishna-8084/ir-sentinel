import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import Overview from './pages/Overview'
import Learn from './pages/Learn'
import Scenarios from './pages/Scenarios'
import ScenarioDetail from './pages/ScenarioDetail'
import Simulation from './pages/Simulation'
import Workspace from './pages/Workspace'
import Mitre from './pages/Mitre'
import Playbooks from './pages/Playbooks'
import Report from './pages/Report'
import Glossary from './pages/Glossary'
import LabCase from './pages/LabCase'
import NotFound from './pages/NotFound'

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Overview />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/scenarios" element={<Scenarios />} />
        <Route path="/scenarios/:id" element={<ScenarioDetail />} />
        <Route path="/simulation" element={<Simulation />} />
        <Route path="/workspace" element={<Workspace />} />
        <Route path="/mitre" element={<Mitre />} />
        <Route path="/playbooks" element={<Playbooks />} />
        <Route path="/report" element={<Report />} />
        <Route path="/glossary" element={<Glossary />} />
        <Route path="/lab" element={<LabCase />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  )
}
