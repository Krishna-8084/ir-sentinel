import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter, MemoryRouter } from 'react-router-dom'
import App from './App'
import { ProgressProvider } from './context/ProgressContext'
import './index.css'

// HashRouter keeps links working on any static host, or when the file is opened directly.
// Some embedded previews have no real web address (about:srcdoc), where HashRouter crashes,
// so there we keep the current page in memory instead.
function hasUsableAddress() {
  try {
    const { origin, href } = window.location
    new URL('/', origin !== 'null' ? origin : href)
    return true
  } catch {
    return false
  }
}
const Router = hasUsableAddress() ? HashRouter : MemoryRouter

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router>
      <ProgressProvider><App /></ProgressProvider>
    </Router>
  </React.StrictMode>,
)
