# SQL Practice

Minimal, browser-based SQL practice platform with 150 case-based data analytics problems (Basic to Advanced), powered by SQLite WebAssembly (`sql.js`).

## Features
- Split-pane UI: Problem statement, expected output preview, dataset schema & row preview, and multiple SQL solutions with explanations
- Live SQL editor with keyword, table, column, CTE, and alias autocomplete (`Ctrl+Space`), `Ctrl+Enter` to run
- Automated result-set checking against reference queries
- Progress and query drafts persisted in `localStorage`
- Zero build step, zero backend required

## Run Locally
Double-click `start.bat` (Windows) or run:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\start.ps1
```
Then open `http://localhost:8765/`.
