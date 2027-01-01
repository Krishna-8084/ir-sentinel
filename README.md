# IR Sentinel – Incident Response Training & Simulation Platform

A frontend-only training site for aspiring SOC analysts, built with React, Vite, Tailwind CSS and Recharts.

The training scenarios use fictional data. **My lab case** (`src/pages/LabCase.jsx`) documents a real
exercise from my own home lab: a harmless encoded PowerShell attack detected and handled with Wazuh and Sysmon.

## View it

- **Website:** open `docs/index.html` (one self-contained file; also used by GitHub Pages).
- **Incident report (PDF):** [`reports/IR-Lab-Report.pdf`](reports/IR-Lab-Report.pdf)
- **Screenshots:** [`src/assets/lab/`](src/assets/lab/)

Computer and user names are masked in this public copy.

## Run it

You need Node.js 20.19+ or 22.12+.

    npm install
    npm run dev          # development server, open the address it prints
    npm run build        # production site in dist/
    npm run build:single # one self-contained file in dist-single/

No backend, database or sign-in. Progress is kept in your browser's localStorage.

## Structure

    src/
      main.jsx, App.jsx     entry point and routes (HashRouter)
      context/              progress state shared by all pages
      data/                 lifecycle, scenarios, simulation, evidence, MITRE, playbooks, glossary
      components/           Layout, ui (panels, checklists, tables), Rich (term tooltips), ProcessTree
      pages/                LabCase (home-lab incident), Overview, Learn, Scenarios, ScenarioDetail, Simulation,
                            Workspace, Mitre, Playbooks, Report, Glossary, NotFound

## Editing content

Lesson text lives in `src/data/`. To explain a new technical word, add it to
`src/data/glossary.js`; it becomes tap-to-explain in lesson text automatically.
