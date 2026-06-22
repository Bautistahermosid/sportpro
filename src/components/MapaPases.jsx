import React, { useRef, useEffect, useState } from 'react';

// ============================================================
// MAPA DE PASES — React Wrapper Component
// Embeds the full Mapa Pases vanilla JS app inside an iframe
// using srcDoc to avoid CSS/JS conflicts with the React app.
// ============================================================

const MAPA_PASES_HTML = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mapa de Pases</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
/* ============================================================
   MAPA DE PASES — Design System & Styles
   ============================================================ */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg:          #080d14;
  --bg-2:        rgba(15, 23, 42, 0.75);
  --bg-3:        rgba(30, 41, 59, 0.45);
  --bg-4:        #1e293b;
  --surface:     #0f172a;
  --surface-2:   #1e293b;
  --border:      rgba(255, 255, 255, 0.06);
  --border-h:    rgba(255, 255, 255, 0.12);
  --accent:      #38bdf8;
  --accent-dim:  rgba(56, 189, 248, 0.12);
  --accent-glow: rgba(56, 189, 248, 0.35);
  --green:       #10b981;
  --green-dim:   rgba(16, 185, 129, 0.12);
  --red:         #f43f5e;
  --red-dim:     rgba(244, 63, 94, 0.12);
  --text-1:      #f8fafc;
  --text-2:      #cbd5e1;
  --text-3:      #64748b;
  --home-c:      #3b82f6;
  --away-c:      #ef4444;
  --header-h:    56px;
  --left-w:      220px;
  --right-w:     290px;
  --radius:      12px;
  --radius-sm:   8px;
  --radius-lg:   18px;
  --ease:        cubic-bezier(0.16, 1, 0.3, 1);
}

html, body {
  height: 100%;
  overflow: hidden;
  background: var(--bg);
  background-image:
    radial-gradient(at 0% 0%, rgba(56, 189, 248, 0.08) 0px, transparent 50%),
    radial-gradient(at 100% 100%, rgba(16, 185, 129, 0.05) 0px, transparent 50%);
  color: var(--text-1);
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  font-size: 13px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

#app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

/* ---- Header ---- */
#app-header {
  height: var(--header-h);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px;
  background: var(--bg-2);
  border-bottom: 1px solid var(--border);
  backdrop-filter: blur(16px);
  z-index: 10;
  flex-wrap: wrap;
}

.hdr-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 800;
  font-size: 15px;
  color: var(--text-1);
  letter-spacing: -0.4px;
  white-space: nowrap;
  min-width: 140px;
}
.hdr-brand svg { filter: drop-shadow(0 0 8px var(--accent-glow)); }
.hdr-brand span {
  background: linear-gradient(135deg, var(--text-1) 30%, var(--accent));
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hdr-match {
  display: flex; align-items: center; gap: 8px;
  background: var(--bg-3);
  padding: 6px 14px; border-radius: var(--radius);
  border: 1px solid var(--border);
}
.hdr-team { font-weight: 700; font-size: 13px; }
.hdr-vs { color: var(--text-3); font-size: 11px; font-weight: 600; }

.hdr-views, .hdr-layouts {
  display: flex; gap: 4px;
  background: rgba(0,0,0,0.2);
  padding: 3px; border-radius: var(--radius-sm);
  border: 1px solid var(--border);
}

.view-btn {
  padding: 5px 10px; border-radius: 5px;
  background: none; border: none;
  color: var(--text-3); font-size: 11px; font-weight: 600;
  cursor: pointer; transition: all 0.18s; white-space: nowrap;
}
.view-btn:hover { color: var(--text-1); background: rgba(255,255,255,0.05); }
.view-btn.active { background: var(--accent-dim); color: var(--accent); }

.hdr-actions { display: flex; gap: 6px; margin-left: auto; }

/* ---- Buttons ---- */
.btn {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 14px; border-radius: var(--radius-sm);
  font-family: inherit; font-size: 12px; font-weight: 600;
  border: 1px solid transparent; cursor: pointer;
  transition: all 0.18s var(--ease);
}
.btn-primary { background: var(--accent); color: #000; }
.btn-primary:hover { filter: brightness(1.15); }
.btn-success { background: var(--green); color: #fff; }
.btn-success:hover { filter: brightness(1.1); }
.btn-danger { background: var(--red); color: #fff; }
.btn-danger:hover { filter: brightness(1.1); }
.btn-ghost {
  background: rgba(255,255,255,0.06); color: var(--text-2);
  border-color: var(--border);
}
.btn-ghost:hover { background: rgba(255,255,255,0.10); color: var(--text-1); }
.btn-icon {
  padding: 7px 10px;
  background: rgba(255,255,255,0.06); color: var(--text-2);
  border-color: var(--border); font-size: 14px;
}
.btn-icon:hover { background: rgba(255,255,255,0.10); color: var(--text-1); }
.btn-danger-ghost { color: var(--red); border-color: rgba(244,63,94,0.2); background: rgba(244,63,94,0.06); }
.btn-danger-ghost:hover { background: rgba(244,63,94,0.12); }
.btn-lg { padding: 10px 22px; font-size: 13px; }
.btn-sm { padding: 5px 10px; font-size: 11px; }
.btn-record {
  background: rgba(244, 63, 94, 0.10);
  color: #f43f5e;
  border-color: rgba(244, 63, 94, 0.25);
  gap: 7px;
}
.btn-record:hover { background: rgba(244, 63, 94, 0.20); }
.btn-record.recording {
  background: rgba(244, 63, 94, 0.22);
  animation: pulse-record 1.8s infinite;
  border-color: rgba(244, 63, 94, 0.5);
}
.btn-shot-record {
  background: rgba(245, 158, 11, 0.10);
  color: #f59e0b;
  border-color: rgba(245, 158, 11, 0.25);
}
.btn-shot-record:hover { background: rgba(245, 158, 11, 0.20); }
.btn-shot-record.recording {
  background: rgba(245, 158, 11, 0.22);
  animation: pulse-record 1.8s infinite;
  border-color: rgba(245, 158, 11, 0.5);
}
.btn-export {
  display: flex; align-items: center; gap: 6px;
  width: 100%; padding: 8px 12px;
  background: var(--surface-2); border: 1px solid var(--border);
  border-radius: var(--radius-sm); color: var(--text-2);
  font-size: 12px; font-weight: 600; cursor: pointer;
  font-family: inherit;
  transition: all 0.18s;
}
.btn-export:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-dim); }

@keyframes pulse-record {
  0%, 100% { box-shadow: 0 0 0 0 rgba(244,63,94,0.4); }
  50% { box-shadow: 0 0 0 6px rgba(244,63,94,0); }
}
.rdot, .sdot {
  width: 8px; height: 8px; border-radius: 50%;
  background: currentColor; flex-shrink: 0;
}
.rdot.active, .sdot.active { animation: blink 0.9s infinite; }
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.2; } }

/* ---- Main Layout ---- */
#main-content {
  flex: 1; display: flex; overflow: hidden; min-height: 0;
}

/* ---- Left Panel ---- */
#left-panel {
  width: var(--left-w); flex-shrink: 0;
  display: flex; flex-direction: column;
  background: var(--bg-2); border-right: 1px solid var(--border);
  overflow-y: auto; overflow-x: hidden;
  padding: 12px 0;
}
#left-panel::-webkit-scrollbar { width: 4px; }
#left-panel::-webkit-scrollbar-track { background: transparent; }
#left-panel::-webkit-scrollbar-thumb { background: var(--border-h); border-radius: 2px; }

.panel-section {
  padding: 12px 14px;
  border-bottom: 1px solid var(--border);
}
.panel-section--grow { flex: 1; }
.ps-title {
  font-size: 10px; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.7px; color: var(--text-3); margin-bottom: 8px;
}

/* Formation selects */
.formation-row { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.form-team-lbl { font-size: 11px; font-weight: 700; min-width: 60px; }
.formation-select {
  flex: 1; background: var(--bg-4); border: 1px solid var(--border);
  border-radius: var(--radius-sm); color: var(--text-1); padding: 5px 8px;
  font-family: inherit; font-size: 11px; cursor: pointer;
}
.formation-select:focus { outline: none; border-color: var(--accent); }

/* Checkboxes */
.cb-row {
  display: flex; align-items: center; gap: 7px;
  font-size: 11px; color: var(--text-2); cursor: pointer;
  padding: 3px 0;
}
.cb-row input[type=checkbox] { accent-color: var(--accent); cursor: pointer; }
.tag-green { color: var(--green); font-weight: 700; }
.tag-red { color: var(--red); font-weight: 700; }

/* Tactical filter */
.tact-team-lbl { font-size: 10px; font-weight: 700; color: var(--text-3); margin-bottom: 4px; }

/* Recent passes */
#recent-passes { display: flex; flex-direction: column; gap: 4px; }
.rp-item {
  display: flex; align-items: center; gap: 6px;
  padding: 5px 7px; border-radius: var(--radius-sm);
  background: var(--bg-3); font-size: 11px;
}
.rp-ok .rp-icon { color: var(--green); }
.rp-err .rp-icon { color: var(--red); }
.rp-icon { font-size: 12px; font-weight: 700; flex-shrink: 0; }
.rp-text { font-weight: 700; }
.rp-names { color: var(--text-3); font-size: 10px; }
.empty-state { color: var(--text-3); font-size: 11px; font-style: italic; text-align: center; padding: 12px 0; }

/* Tips */
.tip-section { border-bottom: none; }
.tip-hint { font-size: 10px; color: var(--text-3); line-height: 1.8; }
.key {
  display: inline-flex; align-items: center; justify-content: center;
  background: var(--bg-4); border: 1px solid var(--border-h);
  border-radius: 4px; padding: 1px 5px; font-size: 9px; font-weight: 700;
  font-family: monospace; color: var(--text-2);
}

/* ---- Field Container ---- */
#field-container {
  flex: 1; display: flex; flex-direction: column;
  position: relative; overflow: hidden; min-width: 0;
}

/* ---- Panels Grid ---- */
.panels-grid {
  flex: 1; overflow: hidden;
  display: flex; gap: 0;
}
.panels-grid.layout-simple { flex-direction: row; }
.panels-grid.layout-heatmap { flex-direction: row; }
.panels-grid.layout-shots { flex-direction: row; }

.split-panel {
  flex: 1; display: flex; flex-direction: column;
  background: var(--bg); border-right: 1px solid var(--border);
  min-width: 0; overflow: hidden;
}
.split-panel:last-child { border-right: none; }

.panel-header {
  height: 32px; flex-shrink: 0;
  display: flex; align-items: center; padding: 0 14px;
  background: var(--bg-2); border-bottom: 1px solid var(--border);
}
.panel-title {
  font-size: 10px; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.5px; color: var(--text-3);
}

.panel-body {
  flex: 1; display: flex; align-items: stretch;
  justify-content: center; overflow: hidden; padding: 0;
}
.panel-body svg {
  width: 100%; height: 100%; display: block;
}

/* Shots layout */
.shots-split-column {
  display: flex; flex-direction: column;
  width: 240px; flex-shrink: 0; border-left: 1px solid var(--border);
}
.shots-split-column .split-panel { border-right: none; border-bottom: 1px solid var(--border); }
.shots-split-column .split-panel:last-child { border-bottom: none; }

/* ---- Status Bar ---- */
.status-bar {
  position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%);
  display: flex; align-items: center; gap: 12px;
  padding: 8px 16px; background: var(--surface);
  border: 1px solid var(--border-h); border-radius: 99px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.6);
  backdrop-filter: blur(12px); z-index: 20;
  max-width: 90%;
  transition: opacity 0.2s, transform 0.2s;
}
.status-bar.hidden { opacity: 0; pointer-events: none; transform: translateX(-50%) translateY(8px); }
.sb-inner { display: flex; align-items: center; gap: 8px; }
.sb-dot {
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--red); animation: blink 0.9s infinite;
}

/* ---- Right Panel ---- */
#right-panel {
  width: var(--right-w); flex-shrink: 0;
  display: flex; flex-direction: column;
  background: var(--bg-2); border-left: 1px solid var(--border);
  overflow: hidden;
}

.stats-tabs {
  display: flex; border-bottom: 1px solid var(--border);
}
.stats-tab {
  flex: 1; padding: 10px 6px;
  background: none; border: none; border-bottom: 2px solid transparent;
  color: var(--text-3); font-family: inherit; font-size: 11px;
  font-weight: 600; cursor: pointer;
  transition: all 0.18s;
}
.stats-tab:hover { color: var(--text-1); }
.stats-tab.active { color: var(--accent); border-bottom-color: var(--accent); }

.tab-panel {
  display: none; flex-direction: column; gap: 8px;
  padding: 12px; overflow-y: auto; flex: 1;
}
.tab-panel.active { display: flex; }
.tab-panel::-webkit-scrollbar { width: 4px; }
.tab-panel::-webkit-scrollbar-thumb { background: var(--border-h); border-radius: 2px; }

/* Team stats */
.ts-card {
  background: var(--bg-3); border: 1px solid var(--border);
  border-radius: var(--radius-sm); padding: 10px 12px;
}
.ts-header { display: flex; align-items: center; gap: 7px; margin-bottom: 8px; }
.ts-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.ts-name { font-weight: 700; font-size: 12px; flex: 1; }
.ts-total { color: var(--text-3); font-size: 11px; }
.ts-bar-row { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.ts-acc { font-size: 13px; font-weight: 800; min-width: 38px; }
.ts-bar {
  flex: 1; height: 6px; background: var(--bg-4);
  border-radius: 3px; overflow: hidden;
}
.ts-fill { height: 100%; border-radius: 3px; transition: width 0.4s var(--ease); }
.ts-pills { display: flex; gap: 6px; }
.pill {
  padding: 2px 8px; border-radius: 99px; font-size: 10px; font-weight: 700;
}
.pill.complete { background: var(--green-dim); color: var(--green); }
.pill.intercepted { background: var(--red-dim); color: var(--red); }
.comparison-block { margin-top: 6px; }
.comp-label { font-size: 10px; color: var(--text-3); margin-bottom: 5px; font-weight: 600; }
.comp-bar { display: flex; height: 8px; border-radius: 4px; overflow: hidden; gap: 2px; }
.comp-seg { display: flex; align-items: center; justify-content: center; font-size: 9px; font-weight: 800; color: rgba(255,255,255,0.9); min-width: 1px; transition: flex 0.5s var(--ease); }
.comp-names { display: flex; justify-content: space-between; margin-top: 4px; font-size: 10px; font-weight: 700; }

/* Player stats */
.pfilt-row { display: flex; gap: 4px; margin-bottom: 8px; }
.pfilt-btn {
  flex: 1; padding: 5px 8px; border-radius: var(--radius-sm);
  background: var(--bg-3); border: 1px solid var(--border);
  color: var(--text-3); font-size: 11px; font-weight: 600;
  cursor: pointer; font-family: inherit; transition: all 0.18s;
}
.pfilt-btn.active { background: var(--accent-dim); color: var(--accent); border-color: rgba(56,189,248,0.25); }
.ps-row {
  background: var(--bg-3); border: 1px solid var(--border);
  border-radius: var(--radius-sm); padding: 8px 10px;
  margin-bottom: 4px;
}
.ps-row:hover { border-color: var(--border-h); }
.ps-badge {
  display: inline-flex; align-items: center; justify-content: center;
  width: 24px; height: 24px; border-radius: 50%;
  font-size: 10px; font-weight: 800; float: left; margin-right: 8px; margin-top: 1px;
}
.ps-info { display: flex; flex-direction: column; margin-bottom: 4px; }
.ps-name { font-weight: 700; font-size: 12px; }
.ps-line { font-size: 10px; color: var(--text-3); }
.ps-data { display: flex; gap: 8px; align-items: center; margin-bottom: 4px; clear: both; }
.ps-acc { font-weight: 800; font-size: 14px; }
.ps-counts { font-size: 10px; color: var(--text-3); }
.ps-minibar { height: 4px; background: var(--bg-4); border-radius: 2px; overflow: hidden; margin-bottom: 4px; }
.ps-minifill { height: 100%; border-radius: 2px; }
.ps-targets { font-size: 10px; color: var(--text-3); }

/* Connections */
.conn-row {
  padding: 6px 0; border-bottom: 1px solid var(--border);
}
.conn-row:last-child { border-bottom: none; }
.conn-names { font-size: 11px; font-weight: 600; margin-bottom: 4px; }
.conn-arr { color: var(--text-3); margin: 0 4px; }
.conn-bar { height: 4px; background: var(--bg-4); border-radius: 2px; overflow: hidden; margin-bottom: 2px; }
.conn-fill { height: 100%; border-radius: 2px; }
.conn-meta { display: flex; gap: 8px; font-size: 10px; color: var(--text-3); }
.cn-total { font-weight: 700; }
.cn-acc { color: var(--green); }

/* Export section */
.export-section {
  padding: 12px 12px 14px;
  border-top: 1px solid var(--border);
  flex-shrink: 0;
}
.export-btns { display: flex; flex-direction: column; gap: 5px; }
.exp-icon { font-size: 14px; }

/* ============================================================
   MODALS
   ============================================================ */
.modal-overlay {
  display: none; position: fixed; inset: 0;
  background: rgba(0, 0, 0, 0.75); backdrop-filter: blur(6px);
  z-index: 100; align-items: center; justify-content: center;
  padding: 20px;
}
.modal-overlay.active { display: flex; }

.modal-box {
  background: var(--surface);
  border: 1px solid var(--border-h);
  border-radius: var(--radius-lg);
  box-shadow: 0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04);
  padding: 28px 24px;
  animation: modal-in 0.25s var(--ease);
  max-height: 90vh; overflow-y: auto;
}
@keyframes modal-in {
  from { opacity: 0; transform: scale(0.94) translateY(12px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}

/* Setup box */
.setup-box { width: 100%; max-width: 720px; }
.step-progress {
  display: flex; align-items: center; margin-bottom: 24px;
}
.step-indicator {
  display: flex; flex-direction: column; align-items: center; gap: 3px;
  opacity: 0.4; transition: opacity 0.2s;
}
.step-indicator.active { opacity: 1; }
.step-indicator.done { opacity: 0.65; }
.si-num {
  width: 28px; height: 28px; border-radius: 50%;
  background: var(--surface-2); border: 2px solid var(--border-h);
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; font-weight: 800;
}
.step-indicator.active .si-num { border-color: var(--accent); color: var(--accent); }
.step-indicator.done .si-num { background: var(--green-dim); border-color: var(--green); color: var(--green); }
.si-lbl { font-size: 10px; font-weight: 600; color: var(--text-3); }
.step-line { flex: 1; height: 2px; background: var(--border-h); margin: 0 8px; margin-bottom: 14px; }

.setup-title { font-size: 20px; font-weight: 800; text-align: center; margin-bottom: 20px; }
.setup-step { display: none; }
.setup-step.active { display: block; }

.teams-grid {
  display: grid; grid-template-columns: 1fr auto 1fr; gap: 16px;
  align-items: start; margin-bottom: 16px;
}
.vs-col {
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; font-weight: 900; color: var(--text-3); padding-top: 40px;
}

.team-config-panel {
  background: var(--bg-3); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 16px;
}
.tc-header {
  font-size: 12px; font-weight: 700; margin-bottom: 14px;
  padding: 6px 12px; border-radius: var(--radius-sm);
  text-align: center;
}
.home-badge { background: rgba(59,130,246,0.1); color: #3b82f6; }
.away-badge { background: rgba(239,68,68,0.1); color: #ef4444; }

.form-group { margin-bottom: 12px; }
.form-group label {
  display: block; font-size: 10px; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.5px;
  color: var(--text-3); margin-bottom: 5px;
}
.fi {
  width: 100%; background: var(--bg-4);
  border: 1px solid var(--border); border-radius: var(--radius-sm);
  color: var(--text-1); padding: 8px 10px;
  font-family: inherit; font-size: 12px;
}
.fi:focus { outline: none; border-color: var(--accent); }
select.fi { cursor: pointer; }

.color-row { display: flex; align-items: center; gap: 8px; }
.color-input { width: 36px; height: 30px; padding: 2px; border-radius: 5px; border: 1px solid var(--border); background: var(--bg-4); cursor: pointer; }
.swatches { display: flex; gap: 5px; flex-wrap: wrap; }
.color-swatch {
  width: 22px; height: 22px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.18);
  cursor: pointer; transition: transform 0.15s; padding: 0;
}
.color-swatch:hover { transform: scale(1.2); border-color: rgba(255,255,255,0.5); }

.setup-nav { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }

/* Player table */
.player-table-wrap { max-height: 340px; overflow-y: auto; border-radius: var(--radius-sm); }
.player-table { width: 100%; border-collapse: collapse; }
.player-table th {
  padding: 8px 10px; text-align: left; font-size: 10px;
  font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;
  color: var(--text-3); background: var(--bg-4);
  position: sticky; top: 0; z-index: 1;
}
.player-table td { padding: 5px 8px; border-bottom: 1px solid var(--border); }
.td-pos { color: var(--text-3); font-size: 11px; width: 28px; }
.td-line { color: var(--text-3); font-size: 11px; }
.pi {
  width: 100%; background: var(--bg-3);
  border: 1px solid var(--border); border-radius: 5px;
  color: var(--text-1); padding: 4px 7px;
  font-family: inherit; font-size: 12px;
}
.pi-name { min-width: 130px; }
.pi:focus { outline: none; border-color: var(--accent); }

/* Pass confirm modal */
.pass-modal-box { width: 360px; text-align: center; }
.pm-icon { font-size: 32px; margin-bottom: 8px; }
.pm-title { font-size: 18px; font-weight: 800; margin-bottom: 10px; }
.pm-desc { color: var(--text-2); margin-bottom: 16px; line-height: 1.8; }
.pm-btns { display: flex; flex-direction: column; gap: 8px; }
.pc-player { font-weight: 800; font-size: 15px; }
.pc-arrow { color: var(--text-3); margin: 0 6px; }

/* Tooltip */
.tooltip {
  position: fixed; z-index: 200;
  background: var(--surface);
  border: 1px solid var(--border-h);
  border-radius: var(--radius);
  padding: 10px 12px;
  box-shadow: 0 12px 40px rgba(0,0,0,0.7);
  pointer-events: none; opacity: 0; transition: opacity 0.15s;
  min-width: 160px;
}
.tooltip.visible { opacity: 1; }
.tip-header { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.tip-num {
  display: inline-flex; align-items: center; justify-content: center;
  width: 26px; height: 26px; border-radius: 50%;
  font-size: 11px; font-weight: 800; flex-shrink: 0;
}
.tip-name { font-weight: 700; font-size: 13px; }
.tip-pos { font-size: 10px; color: var(--text-3); margin-bottom: 8px; }
.tip-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; margin-bottom: 6px; }
.tip-stat { text-align: center; }
.ts-val { font-size: 14px; font-weight: 800; }
.ts-lbl { font-size: 9px; color: var(--text-3); font-weight: 600; }
.ts-val.green { color: var(--green); }
.ts-val.red { color: var(--red); }
.tip-targets { font-size: 10px; color: var(--text-3); }

/* Field cursor */
#field-svg.pass-mode { cursor: crosshair; }

/* Heatmap zones */
.heatmap-zone {
  cursor: pointer;
  stroke: rgba(255,255,255,0.06);
  stroke-width: 1;
  transition: fill 0.3s;
}
.heatmap-zone:hover { stroke: rgba(249,115,22,0.6); stroke-width: 1.5; }
.heatmap-zone.active-target:hover { stroke: rgba(56,189,248,0.8); stroke-width: 2; fill: rgba(56,189,248,0.12) !important; }

/* Shot markers */
.shot-marker { cursor: pointer; }
  </style>
</head>
<body>

<!-- SETUP MODAL (3 steps) -->
<div id="setup-modal" class="modal-overlay active">
  <div class="modal-box setup-box">
    <div class="step-progress">
      <div class="step-indicator active" data-step="1">
        <span class="si-num">1</span><span class="si-lbl">Equipos</span>
      </div>
      <div class="step-line"></div>
      <div class="step-indicator" data-step="2">
        <span class="si-num">2</span><span class="si-lbl">Local</span>
      </div>
      <div class="step-line"></div>
      <div class="step-indicator" data-step="3">
        <span class="si-num">3</span><span class="si-lbl">Visitante</span>
      </div>
    </div>

    <div id="ss-1" class="setup-step active">
      <h2 class="setup-title">Configurar Partido ⚽</h2>
      <div class="teams-grid">
        <div class="team-config-panel">
          <div class="tc-header home-badge">Equipo Local 🏠</div>
          <div class="form-group">
            <label>Nombre</label>
            <input id="home-name" type="text" value="Local" placeholder="Nombre del equipo" class="fi">
          </div>
          <div class="form-group">
            <label>Color</label>
            <div class="color-row">
              <input id="home-color" type="color" value="#3b82f6" class="color-input">
              <div class="swatches">
                <button class="color-swatch" data-team="home" data-color="#3b82f6" style="background:#3b82f6"></button>
                <button class="color-swatch" data-team="home" data-color="#06b6d4" style="background:#06b6d4"></button>
                <button class="color-swatch" data-team="home" data-color="#22c55e" style="background:#22c55e"></button>
                <button class="color-swatch" data-team="home" data-color="#f59e0b" style="background:#f59e0b"></button>
                <button class="color-swatch" data-team="home" data-color="#8b5cf6" style="background:#8b5cf6"></button>
                <button class="color-swatch" data-team="home" data-color="#e2e8f0" style="background:#e2e8f0"></button>
              </div>
            </div>
          </div>
          <div class="form-group">
            <label>Formación</label>
            <select id="home-formation" class="fi">
              <option value="4-4-2">4-4-2</option><option value="4-3-3">4-3-3</option>
              <option value="4-2-3-1">4-2-3-1</option><option value="3-5-2">3-5-2</option>
              <option value="5-3-2">5-3-2</option><option value="3-4-3">3-4-3</option>
              <option value="4-5-1">4-5-1</option><option value="4-1-4-1">4-1-4-1</option>
            </select>
          </div>
        </div>

        <div class="vs-col">VS</div>

        <div class="team-config-panel">
          <div class="tc-header away-badge">Equipo Visitante ✈️</div>
          <div class="form-group">
            <label>Nombre</label>
            <input id="away-name" type="text" value="Visitante" placeholder="Nombre del equipo" class="fi">
          </div>
          <div class="form-group">
            <label>Color</label>
            <div class="color-row">
              <input id="away-color" type="color" value="#ef4444" class="color-input">
              <div class="swatches">
                <button class="color-swatch" data-team="away" data-color="#ef4444" style="background:#ef4444"></button>
                <button class="color-swatch" data-team="away" data-color="#f97316" style="background:#f97316"></button>
                <button class="color-swatch" data-team="away" data-color="#ec4899" style="background:#ec4899"></button>
                <button class="color-swatch" data-team="away" data-color="#10b981" style="background:#10b981"></button>
                <button class="color-swatch" data-team="away" data-color="#a855f7" style="background:#a855f7"></button>
                <button class="color-swatch" data-team="away" data-color="#6b7280" style="background:#6b7280"></button>
              </div>
            </div>
          </div>
          <div class="form-group">
            <label>Formación</label>
            <select id="away-formation" class="fi">
              <option value="4-4-2">4-4-2</option><option value="4-3-3">4-3-3</option>
              <option value="4-2-3-1">4-2-3-1</option><option value="3-5-2">3-5-2</option>
              <option value="5-3-2">5-3-2</option><option value="3-4-3">3-4-3</option>
              <option value="4-5-1">4-5-1</option><option value="4-1-4-1">4-1-4-1</option>
            </select>
          </div>
        </div>
      </div>
      <div class="setup-nav">
        <button id="btn-next-1" class="btn btn-primary btn-lg">Siguiente →</button>
      </div>
    </div>

    <div id="ss-2" class="setup-step">
      <h2 class="setup-title">Jugadores — <span id="step2-title" style="color:#3b82f6">Local</span></h2>
      <div class="player-table-wrap">
        <table class="player-table">
          <thead><tr><th>#</th><th>Número</th><th>Nombre</th><th>Posición</th></tr></thead>
          <tbody id="home-tbody"></tbody>
        </table>
      </div>
      <div class="setup-nav">
        <button id="btn-back-2" class="btn btn-ghost">← Atrás</button>
        <button id="btn-next-2" class="btn btn-primary btn-lg">Siguiente →</button>
      </div>
    </div>

    <div id="ss-3" class="setup-step">
      <h2 class="setup-title">Jugadores — <span id="step3-title" style="color:#ef4444">Visitante</span></h2>
      <div class="player-table-wrap">
        <table class="player-table">
          <thead><tr><th>#</th><th>Número</th><th>Nombre</th><th>Posición</th></tr></thead>
          <tbody id="away-tbody"></tbody>
        </table>
      </div>
      <div class="setup-nav">
        <button id="btn-back-3" class="btn btn-ghost">← Atrás</button>
        <button id="btn-finish" class="btn btn-success btn-lg">⚽ ¡Empezar!</button>
      </div>
    </div>
  </div>
</div>

<!-- PASS CONFIRM MODAL -->
<div id="pass-confirm-modal" class="modal-overlay">
  <div class="modal-box pass-modal-box">
    <div class="pm-icon">⚽</div>
    <h3 class="pm-title">¿Resultado del pase?</h3>
    <div id="pass-confirm-description" class="pm-desc"></div>
    <div class="pm-btns">
      <button id="btn-pass-complete" class="btn btn-success btn-lg">✓ Completado</button>
      <button id="btn-pass-intercepted" class="btn btn-danger btn-lg">✗ Interceptado</button>
      <button id="btn-pass-cancel" class="btn btn-ghost">Cancelar</button>
    </div>
  </div>
</div>

<!-- SHOT CONFIRM MODAL -->
<div id="shot-confirm-modal" class="modal-overlay">
  <div class="modal-box pass-modal-box">
    <div class="pm-icon">🥅</div>
    <h3 class="pm-title">¿Resultado del tiro?</h3>
    <div id="shot-confirm-description" class="pm-desc"></div>
    <div class="form-group" style="text-align: left; margin: 16px 0;">
      <label style="font-weight: 700; font-size: 11px; text-transform: uppercase; color: var(--text-3); letter-spacing: 0.5px; margin-bottom: 6px; display: block;">Jugador que pateó</label>
      <select id="shot-player-select" class="fi" style="background: var(--bg-4); border: 1px solid var(--border); border-radius: var(--radius-sm); color: var(--text-1); padding: 8px; width: 100%; font-family: inherit; font-size: 13px;"></select>
    </div>
    <div class="pm-btns">
      <button id="btn-shot-goal" class="btn btn-success btn-lg">⚽ ¡Gol!</button>
      <button id="btn-shot-saved" class="btn btn-primary btn-lg">👐 Atajado / Palo</button>
      <button id="btn-shot-missed" class="btn btn-danger btn-lg">❌ Desviado / Afuera</button>
      <button id="btn-shot-cancel" class="btn btn-ghost">Cancelar</button>
    </div>
  </div>
</div>

<!-- Tooltip -->
<div id="player-tooltip" class="tooltip"></div>

<!-- MAIN APP -->
<div id="app">
  <!-- HEADER -->
  <header id="app-header">
    <div class="hdr-brand">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" stroke="var(--accent)" stroke-width="2"/>
        <polygon points="12,5 14.5,9 19,9.5 15.5,13 16.5,17.5 12,15 7.5,17.5 8.5,13 5,9.5 9.5,9" stroke="var(--accent)" stroke-width="1.2" fill="none"/>
      </svg>
      <span>Mapa de Pases</span>
    </div>

    <div class="hdr-match">
      <span id="hdr-home" class="hdr-team home">Local</span>
      <span class="hdr-vs">VS</span>
      <span id="hdr-away" class="hdr-team away">Visitante</span>
    </div>

    <div class="hdr-views">
      <button class="view-btn active" data-view="full" id="view-full">⚽ Completo</button>
      <button class="view-btn" data-view="home" id="view-home">🏠 Local</button>
      <button class="view-btn" data-view="away" id="view-away">✈️ Visitante</button>
      <button class="view-btn" data-view="tactical" id="view-tactical">🎯 Táctico</button>
    </div>

    <div class="hdr-layouts" style="display:flex;gap:4px;background:rgba(0,0,0,0.2);padding:3px;border-radius:var(--radius-sm);border:1px solid var(--border);">
      <button class="view-btn layout-btn active" data-layout="simple" id="layout-simple">📺 Pizarra</button>
      <button class="view-btn layout-btn" data-layout="heatmap" id="layout-heatmap">🔥 Calor</button>
      <button class="view-btn layout-btn" data-layout="shots" id="layout-shots">🎯 Tiros</button>
    </div>

    <div class="hdr-actions">
      <button id="btn-pass-mode" class="btn btn-record" title="Registrar Pase (P)">
        <span class="rdot"></span>Pase
      </button>
      <button id="btn-shot-mode" class="btn btn-record btn-shot-record" title="Registrar Tiro (T)">
        <span class="sdot"></span>Tiro
      </button>
      <button id="btn-undo" class="btn btn-icon" title="Deshacer último (Ctrl+Z)">↩</button>
      <button id="btn-setup" class="btn btn-icon" title="Configuración">⚙</button>
      <button id="btn-reset-match" class="btn btn-icon btn-danger-ghost" title="Nuevo partido">🗑</button>
    </div>
  </header>

  <!-- MAIN CONTENT -->
  <div id="main-content">

    <!-- LEFT PANEL -->
    <aside id="left-panel">
      <div class="panel-section">
        <div class="ps-title">Formaciones</div>
        <div class="formation-row">
          <label id="home-formation-label" class="form-team-lbl home">Local</label>
          <select id="home-formation-select" class="formation-select">
            <option value="4-4-2">4-4-2</option><option value="4-3-3">4-3-3</option>
            <option value="4-2-3-1">4-2-3-1</option><option value="3-5-2">3-5-2</option>
            <option value="5-3-2">5-3-2</option><option value="3-4-3">3-4-3</option>
            <option value="4-5-1">4-5-1</option><option value="4-1-4-1">4-1-4-1</option>
          </select>
        </div>
        <div class="formation-row">
          <label id="away-formation-label" class="form-team-lbl away">Visitante</label>
          <select id="away-formation-select" class="formation-select">
            <option value="4-4-2">4-4-2</option><option value="4-3-3">4-3-3</option>
            <option value="4-2-3-1">4-2-3-1</option><option value="3-5-2">3-5-2</option>
            <option value="5-3-2">5-3-2</option><option value="3-4-3">3-4-3</option>
            <option value="4-5-1">4-5-1</option><option value="4-1-4-1">4-1-4-1</option>
          </select>
        </div>
      </div>

      <div class="panel-section" id="tactical-filter" style="display:none">
        <div class="ps-title">Filtro Táctico</div>
        <div class="tact-team">
          <div class="tact-team-lbl" id="tact-home-label">Local</div>
          <label class="cb-row"><input type="checkbox" data-team="home" data-line="gk" checked> Arquero</label>
          <label class="cb-row"><input type="checkbox" data-team="home" data-line="def" checked> Defensas</label>
          <label class="cb-row"><input type="checkbox" data-team="home" data-line="mid" checked> Mediocampo</label>
          <label class="cb-row"><input type="checkbox" data-team="home" data-line="fwd" checked> Delanteros</label>
        </div>
        <div class="tact-team" style="margin-top:10px">
          <div class="tact-team-lbl" id="tact-away-label">Visitante</div>
          <label class="cb-row"><input type="checkbox" data-team="away" data-line="gk" checked> Arquero</label>
          <label class="cb-row"><input type="checkbox" data-team="away" data-line="def" checked> Defensas</label>
          <label class="cb-row"><input type="checkbox" data-team="away" data-line="mid" checked> Mediocampo</label>
          <label class="cb-row"><input type="checkbox" data-team="away" data-line="fwd" checked> Delanteros</label>
        </div>
      </div>

      <div class="panel-section">
        <div class="ps-title">Visualización</div>
        <label class="cb-row"><input type="checkbox" id="chk-home" checked> Pases Local</label>
        <label class="cb-row"><input type="checkbox" id="chk-away" checked> Pases Visitante</label>
        <label class="cb-row"><input type="checkbox" id="chk-complete" checked> <span class="tag-green">✓</span> Completados</label>
        <label class="cb-row"><input type="checkbox" id="chk-intercepted" checked> <span class="tag-red">✗</span> Interceptados</label>
      </div>

      <div class="panel-section panel-section--grow">
        <div class="ps-title">Últimos Pases</div>
        <div id="recent-passes"><p class="empty-state">Sin pases aún</p></div>
      </div>

      <div class="panel-section tip-section">
        <div class="tip-hint">
          <span class="key">P</span> = Modo pase &nbsp;·&nbsp;
          <span class="key">T</span> = Modo tiro &nbsp;·&nbsp;
          <span class="key">Esc</span> = Cancelar &nbsp;·&nbsp;
          <span class="key">Ctrl+Z</span> = Deshacer
        </div>
      </div>
    </aside>

    <!-- FIELD CONTAINER -->
    <main id="field-container">
      <svg style="display:none">
        <defs>
          <pattern id="grass-stripes" x="0" y="0" width="700" height="90" patternUnits="userSpaceOnUse">
            <rect width="700" height="45" fill="#12221a"/>
            <rect y="45" width="700" height="45" fill="#172b21"/>
          </pattern>
          <radialGradient id="field-vignette" cx="50%" cy="50%" r="70%">
            <stop offset="40%" stop-color="transparent"/>
            <stop offset="100%" stop-color="rgba(0,0,0,0.6)"/>
          </radialGradient>
          <marker id="arrow-complete" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="strokeWidth" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981"/>
          </marker>
          <marker id="arrow-intercepted" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="strokeWidth" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#f43f5e"/>
          </marker>
          <marker id="arrow-temp" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="strokeWidth" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(255,255,255,0.7)"/>
          </marker>
          <filter id="glow-filter" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
      </svg>

      <div id="panels-grid" class="panels-grid"></div>

      <div id="pass-status-bar" class="status-bar hidden">
        <div class="sb-inner">
          <span class="sb-dot"></span>
          <span id="pass-status-text">Seleccioná el jugador</span>
        </div>
        <button id="btn-cancel-pass" class="btn btn-ghost btn-sm">Cancelar (Esc)</button>
      </div>
    </main>

    <!-- RIGHT PANEL (Stats) -->
    <aside id="right-panel">
      <div class="stats-tabs">
        <button class="stats-tab active" data-tab="team">Equipo</button>
        <button class="stats-tab" data-tab="players">Jugadores</button>
        <button class="stats-tab" data-tab="connections">Conexiones</button>
      </div>
      <div id="tab-team" class="tab-panel active"><p class="empty-state">Sin datos aún</p></div>
      <div id="tab-players" class="tab-panel">
        <div class="pfilt-row">
          <button class="pfilt-btn active" data-filter="all">Todos</button>
          <button class="pfilt-btn" data-filter="home">Local</button>
          <button class="pfilt-btn" data-filter="away">Visitante</button>
        </div>
        <div id="player-stats-content"><p class="empty-state">Sin datos aún</p></div>
      </div>
      <div id="tab-connections" class="tab-panel">
        <div id="connections-content"><p class="empty-state">Sin pases aún</p></div>
      </div>
      <div class="export-section">
        <div class="ps-title">Exportar</div>
        <div class="export-btns">
          <button id="btn-export-json" class="btn btn-export"><span class="exp-icon">{ }</span>JSON</button>
          <button id="btn-export-csv" class="btn btn-export"><span class="exp-icon">📊</span>CSV</button>
          <button id="btn-export-png" class="btn btn-export"><span class="exp-icon">🖼</span>PNG</button>
        </div>
      </div>
    </aside>

  </div>
</div>

<script>
'use strict';

// ============================================================
// STATE
// ============================================================
const AppState = {
  teams: {
    home: { name: 'Local',     color: '#3b82f6', formation: '4-4-2', players: [] },
    away: { name: 'Visitante', color: '#ef4444', formation: '4-4-2', players: [] }
  },
  passes: [],
  shots: [],
  viewMode: 'full',
  tacticalFilter: { home: ['gk','def','mid','fwd'], away: ['gk','def','mid','fwd'] },
  filters: { showPassesHome: true, showPassesAway: true, showComplete: true, showIntercepted: true },
  passFlow: { state: 'idle', from: null },
  passMode: false,
  shotFlow: { state: 'idle', team: null, playerId: null },
  shotMode: false,
  setupDone: false,
  layoutMode: 'simple'
};

const STORAGE_KEY = 'mapaPases_v2_embedded';

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      teams: AppState.teams, passes: AppState.passes, shots: AppState.shots,
      viewMode: AppState.viewMode, tacticalFilter: AppState.tacticalFilter,
      filters: AppState.filters, setupDone: AppState.setupDone, layoutMode: AppState.layoutMode
    }));
  } catch(e) {}
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const d = JSON.parse(raw);
    if (d.teams?.home) Object.assign(AppState.teams.home, d.teams.home);
    if (d.teams?.away) Object.assign(AppState.teams.away, d.teams.away);
    AppState.passes = d.passes || [];
    AppState.shots = d.shots || [];
    AppState.viewMode = d.viewMode || 'full';
    if (d.tacticalFilter) AppState.tacticalFilter = d.tacticalFilter;
    if (d.filters) AppState.filters = d.filters;
    AppState.setupDone = d.setupDone || false;
    AppState.layoutMode = d.layoutMode || 'simple';
    return AppState.setupDone && AppState.teams.home.players.length > 0;
  } catch(e) { return false; }
}

function clearSavedState() { localStorage.removeItem(STORAGE_KEY); }

function addPass(fromTeam, fromId, toTeam, toId, type, zone) {
  const finalZone = zone || getPlayerZone(toTeam, toId);
  AppState.passes.push({
    id: Date.now() + '-' + Math.random().toString(36).slice(2),
    fromTeam, fromId, toTeam, toId, type, zone: finalZone, timestamp: Date.now()
  });
  saveState();
}

function getZoneName(c, r, team) {
  let tr = (team === 'home') ? (3 - r) : r;
  let tc = (team === 'home') ? c : (2 - c);
  if (tr === 0) { return tc === 0 ? 'Lateral Izquierdo' : tc === 1 ? 'Centro Defensivo' : 'Lateral Derecho'; }
  else if (tr === 1) { return tc === 0 ? 'Volante Izquierdo' : tc === 1 ? 'Volante Centro' : 'Volante Derecho'; }
  else if (tr === 2) { return tc === 0 ? 'Creación Izquierda' : tc === 1 ? 'Creación Centro' : 'Creación Derecha'; }
  else { return tc === 0 ? 'Extremo Izquierdo' : tc === 1 ? 'Centro Ataque / Área' : 'Extremo Derecho'; }
}

function getZoneAt(x, y, team) {
  const col = Math.floor((x - 25) / (650 / 3));
  const row = Math.floor((y - 25) / (1010 / 4));
  return getZoneName(Math.max(0,Math.min(2,col)), Math.max(0,Math.min(3,row)), team);
}

function getPlayerZone(team, playerId) {
  const p = AppState.teams[team].players.find(pl => pl.id === playerId);
  if (!p) return '';
  return getZoneAt(p.x, p.y, team);
}

function undoLastPass() {
  if (!AppState.passes.length) return false;
  AppState.passes.pop(); saveState(); return true;
}

function resetPassFlow() { AppState.passFlow = { state: 'idle', from: null, to: null }; }

function getContrastColor(hex) {
  if (!hex || hex.length < 7) return '#ffffff';
  const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
  return (0.299*r + 0.587*g + 0.114*b) / 255 > 0.55 ? '#111111' : '#ffffff';
}

// ============================================================
// FIELD CONSTANTS
// ============================================================
const FIELD = {
  svgW:700, svgH:1060, left:25, right:675, top:25, bottom:1035,
  midX:350, midY:530, fieldW:650, fieldH:1010, halfH:505,
  penAreaHalfW:193, penAreaH:158, goalAreaHalfW:88, goalAreaH:53,
  penSpotDist:105, centerCircleR:88, cornerArcR:10, goalHalfW:35, goalDepth:16,
};

// ============================================================
// FORMATIONS
// ============================================================
const FORMATION_DEFS = {
  '4-4-2': [{line:'gk',relX:0.500,relY:0.04},{line:'def',relX:0.140,relY:0.20},{line:'def',relX:0.375,relY:0.17},{line:'def',relX:0.625,relY:0.17},{line:'def',relX:0.860,relY:0.20},{line:'mid',relX:0.140,relY:0.44},{line:'mid',relX:0.375,relY:0.40},{line:'mid',relX:0.625,relY:0.40},{line:'mid',relX:0.860,relY:0.44},{line:'fwd',relX:0.360,relY:0.64},{line:'fwd',relX:0.640,relY:0.64}],
  '4-3-3': [{line:'gk',relX:0.500,relY:0.04},{line:'def',relX:0.140,relY:0.20},{line:'def',relX:0.375,relY:0.17},{line:'def',relX:0.625,relY:0.17},{line:'def',relX:0.860,relY:0.20},{line:'mid',relX:0.280,relY:0.43},{line:'mid',relX:0.500,relY:0.40},{line:'mid',relX:0.720,relY:0.43},{line:'fwd',relX:0.170,relY:0.66},{line:'fwd',relX:0.500,relY:0.69},{line:'fwd',relX:0.830,relY:0.66}],
  '4-2-3-1': [{line:'gk',relX:0.500,relY:0.04},{line:'def',relX:0.140,relY:0.20},{line:'def',relX:0.375,relY:0.17},{line:'def',relX:0.625,relY:0.17},{line:'def',relX:0.860,relY:0.20},{line:'mid',relX:0.350,relY:0.34},{line:'mid',relX:0.650,relY:0.34},{line:'mid',relX:0.170,relY:0.52},{line:'mid',relX:0.500,relY:0.54},{line:'mid',relX:0.830,relY:0.52},{line:'fwd',relX:0.500,relY:0.70}],
  '3-5-2': [{line:'gk',relX:0.500,relY:0.04},{line:'def',relX:0.250,relY:0.20},{line:'def',relX:0.500,relY:0.17},{line:'def',relX:0.750,relY:0.20},{line:'mid',relX:0.100,relY:0.44},{line:'mid',relX:0.300,relY:0.40},{line:'mid',relX:0.500,relY:0.38},{line:'mid',relX:0.700,relY:0.40},{line:'mid',relX:0.900,relY:0.44},{line:'fwd',relX:0.350,relY:0.66},{line:'fwd',relX:0.650,relY:0.66}],
  '5-3-2': [{line:'gk',relX:0.500,relY:0.04},{line:'def',relX:0.100,relY:0.21},{line:'def',relX:0.300,relY:0.18},{line:'def',relX:0.500,relY:0.16},{line:'def',relX:0.700,relY:0.18},{line:'def',relX:0.900,relY:0.21},{line:'mid',relX:0.280,relY:0.44},{line:'mid',relX:0.500,relY:0.40},{line:'mid',relX:0.720,relY:0.44},{line:'fwd',relX:0.360,relY:0.66},{line:'fwd',relX:0.640,relY:0.66}],
  '3-4-3': [{line:'gk',relX:0.500,relY:0.04},{line:'def',relX:0.250,relY:0.20},{line:'def',relX:0.500,relY:0.17},{line:'def',relX:0.750,relY:0.20},{line:'mid',relX:0.170,relY:0.42},{line:'mid',relX:0.400,relY:0.39},{line:'mid',relX:0.600,relY:0.39},{line:'mid',relX:0.830,relY:0.42},{line:'fwd',relX:0.170,relY:0.66},{line:'fwd',relX:0.500,relY:0.69},{line:'fwd',relX:0.830,relY:0.66}],
  '4-5-1': [{line:'gk',relX:0.500,relY:0.04},{line:'def',relX:0.140,relY:0.20},{line:'def',relX:0.375,relY:0.17},{line:'def',relX:0.625,relY:0.17},{line:'def',relX:0.860,relY:0.20},{line:'mid',relX:0.100,relY:0.44},{line:'mid',relX:0.300,relY:0.40},{line:'mid',relX:0.500,relY:0.38},{line:'mid',relX:0.700,relY:0.40},{line:'mid',relX:0.900,relY:0.44},{line:'fwd',relX:0.500,relY:0.66}],
  '4-1-4-1': [{line:'gk',relX:0.500,relY:0.04},{line:'def',relX:0.140,relY:0.20},{line:'def',relX:0.375,relY:0.17},{line:'def',relX:0.625,relY:0.17},{line:'def',relX:0.860,relY:0.20},{line:'mid',relX:0.500,relY:0.33},{line:'mid',relX:0.140,relY:0.50},{line:'mid',relX:0.375,relY:0.47},{line:'mid',relX:0.625,relY:0.47},{line:'mid',relX:0.860,relY:0.50},{line:'fwd',relX:0.500,relY:0.68}],
};

function relToSVG(relX, relY, team) {
  return {
    x: FIELD.left + relX * FIELD.fieldW,
    y: team === 'home' ? FIELD.bottom - relY * FIELD.halfH : FIELD.top + relY * FIELD.halfH
  };
}

function applyFormation(team, formKey) {
  const def = FORMATION_DEFS[formKey]; if (!def) return;
  const players = AppState.teams[team].players;
  def.forEach((pos, i) => {
    if (!players[i]) return;
    const c = relToSVG(pos.relX, pos.relY, team);
    players[i].x = c.x; players[i].y = c.y; players[i].line = pos.line;
  });
  AppState.teams[team].formation = formKey; saveState();
}

function getLineLabel(line) {
  return { gk:'Arquero', def:'Defensa', mid:'Mediocampista', fwd:'Delantero' }[line] || line;
}

// ============================================================
// FIELD DRAWING
// ============================================================
function drawField() {
  const grassEl = document.getElementById('layer-grass');
  const linesEl = document.getElementById('layer-field-lines');
  if (!grassEl || !linesEl) return;
  const F = FIELD, lw = 1.5, lc = 'rgba(255,255,255,0.35)';
  grassEl.innerHTML = \`<rect x="0" y="0" width="\${F.svgW}" height="\${F.svgH}" fill="#080d14"/><rect x="\${F.left}" y="\${F.top}" width="\${F.fieldW}" height="\${F.fieldH}" fill="url(#grass-stripes)"/><rect x="\${F.left}" y="\${F.top}" width="\${F.fieldW}" height="\${F.fieldH}" fill="url(#field-vignette)" opacity="0.6"/>\`;
  const penL=F.midX-F.penAreaHalfW, gaL=F.midX-F.goalAreaHalfW, glL=F.midX-F.goalHalfW, r=F.cornerArcR;
  const d=F.penAreaH-F.penSpotDist, arcOffset=Math.sqrt(F.centerCircleR**2-d**2);
  const arcX1=F.midX-arcOffset, arcX2=F.midX+arcOffset;
  linesEl.innerHTML = \`
    <rect x="\${F.left}" y="\${F.top}" width="\${F.fieldW}" height="\${F.fieldH}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/>
    <line x1="\${F.left}" y1="\${F.midY}" x2="\${F.right}" y2="\${F.midY}" stroke="\${lc}" stroke-width="\${lw}"/>
    <circle cx="\${F.midX}" cy="\${F.midY}" r="\${F.centerCircleR}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/>
    <circle cx="\${F.midX}" cy="\${F.midY}" r="3.5" fill="\${lc}"/>
    <rect x="\${penL}" y="\${F.top}" width="\${F.penAreaHalfW*2}" height="\${F.penAreaH}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/>
    <rect x="\${gaL}" y="\${F.top}" width="\${F.goalAreaHalfW*2}" height="\${F.goalAreaH}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/>
    <circle cx="\${F.midX}" cy="\${F.top+F.penSpotDist}" r="3" fill="\${lc}"/>
    <path d="M \${arcX1} \${F.top+F.penAreaH} A \${F.centerCircleR} \${F.centerCircleR} 0 0 1 \${arcX2} \${F.top+F.penAreaH}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/>
    <rect x="\${glL}" y="\${F.top-F.goalDepth}" width="\${F.goalHalfW*2}" height="\${F.goalDepth}" fill="rgba(255,255,255,0.02)" stroke="\${lc}" stroke-width="\${lw}"/>
    <rect x="\${penL}" y="\${F.bottom-F.penAreaH}" width="\${F.penAreaHalfW*2}" height="\${F.penAreaH}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/>
    <rect x="\${gaL}" y="\${F.bottom-F.goalAreaH}" width="\${F.goalAreaHalfW*2}" height="\${F.goalAreaH}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/>
    <circle cx="\${F.midX}" cy="\${F.bottom-F.penSpotDist}" r="3" fill="\${lc}"/>
    <path d="M \${arcX1} \${F.bottom-F.penAreaH} A \${F.centerCircleR} \${F.centerCircleR} 0 0 0 \${arcX2} \${F.bottom-F.penAreaH}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/>
    <rect x="\${glL}" y="\${F.bottom}" width="\${F.goalHalfW*2}" height="\${F.goalDepth}" fill="rgba(255,255,255,0.02)" stroke="\${lc}" stroke-width="\${lw}"/>
    <path d="M \${F.left+r} \${F.top} A \${r} \${r} 0 0 1 \${F.left} \${F.top+r}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/>
    <path d="M \${F.right-r} \${F.top} A \${r} \${r} 0 0 0 \${F.right} \${F.top+r}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/>
    <path d="M \${F.right-r} \${F.bottom} A \${r} \${r} 0 0 1 \${F.right} \${F.bottom-r}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/>
    <path d="M \${F.left+r} \${F.bottom} A \${r} \${r} 0 0 0 \${F.left} \${F.bottom-r}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/>
    <text id="field-away-label" x="\${F.midX}" y="\${F.midY-12}" fill="rgba(255,255,255,0.12)" font-size="14" font-family="Inter,sans-serif" font-weight="800" text-anchor="middle" letter-spacing="3"></text>
    <text id="field-home-label" x="\${F.midX}" y="\${F.midY+26}" fill="rgba(255,255,255,0.12)" font-size="14" font-family="Inter,sans-serif" font-weight="800" text-anchor="middle" letter-spacing="3"></text>
  \`;
  updateFieldLabels();
}

function updateFieldLabels() {
  const hl = document.getElementById('field-home-label');
  const al = document.getElementById('field-away-label');
  if (hl) hl.textContent = AppState.teams.home.name.toUpperCase();
  if (al) al.textContent = AppState.teams.away.name.toUpperCase();
}

// ============================================================
// VIEWS
// ============================================================
function getVisiblePlayers() {
  const vm = AppState.viewMode, tf = AppState.tacticalFilter;
  const home = AppState.teams.home.players, away = AppState.teams.away.players;
  switch (vm) {
    case 'home': return { home, away: [] };
    case 'away': return { home: [], away };
    case 'tactical': return { home: home.filter(p => tf.home.includes(p.line)), away: away.filter(p => tf.away.includes(p.line)) };
    default: return { home, away };
  }
}

function setViewMode(mode) {
  AppState.viewMode = mode; updateViewUI(); renderPlayers(); renderPasses(); saveState();
  if (typeof renderPanelsGrid === 'function') renderPanelsGrid();
}

function updateViewUI() {
  document.querySelectorAll('.view-btn[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === AppState.viewMode));
  document.getElementById('tactical-filter').style.display = AppState.viewMode === 'tactical' ? 'block' : 'none';
  document.querySelectorAll('#tactical-filter input[type=checkbox]').forEach(cb => {
    cb.checked = AppState.tacticalFilter[cb.dataset.team]?.includes(cb.dataset.line) ?? true;
  });
}

function setupViewModeButtons() {
  document.querySelectorAll('.view-btn[data-view]').forEach(btn =>
    btn.addEventListener('click', () => setViewMode(btn.dataset.view)));
}

function setupTacticalFilters() {
  document.querySelectorAll('#tactical-filter input[type=checkbox]').forEach(cb => {
    cb.addEventListener('change', () => {
      const team = cb.dataset.team, line = cb.dataset.line, tf = AppState.tacticalFilter;
      if (cb.checked) { if (!tf[team].includes(line)) tf[team].push(line); }
      else { tf[team] = tf[team].filter(l => l !== line); }
      renderPlayers(); renderPasses(); saveState();
      if (typeof renderPanelsGrid === 'function') renderPanelsGrid();
    });
  });
}

// ============================================================
// PLAYERS
// ============================================================
const PLAYER_R = 20;

function renderPlayers() {
  const layer = document.getElementById('layer-players');
  if (!layer) return;
  const { home, away } = getVisiblePlayers();
  let html = '';
  home.forEach(p => { html += buildPlayerSVG(p, 'home'); });
  away.forEach(p => { html += buildPlayerSVG(p, 'away'); });
  layer.innerHTML = html;
  setupPlayerEvents();
}

function buildPlayerSVG(p, team) {
  const color = AppState.teams[team].color, textClr = getContrastColor(color);
  const isOrigin = AppState.passFlow.state === 'from' && AppState.passFlow.from?.team === team && AppState.passFlow.from?.id === p.id;
  const isPotentialTarget = AppState.passFlow.state === 'from' && AppState.passFlow.from?.team === team && AppState.passFlow.from?.id !== p.id;
  const ringEl = isOrigin ? \`<circle class="player-ring" cx="0" cy="0" r="\${PLAYER_R+9}" fill="none" stroke="\${color}" stroke-width="2.5" opacity="0.75"/>\` : '';
  const glowFilter = isOrigin ? ' filter="url(#glow-filter)"' : '';
  const highlightStroke = isPotentialTarget && AppState.passMode ? \`stroke="rgba(255,255,255,0.9)" stroke-width="3"\` : \`stroke="rgba(255,255,255,0.25)" stroke-width="1.5"\`;
  const cursor = AppState.passMode ? 'pointer' : 'grab';
  const name = p.name.length > 9 ? p.name.substring(0,8)+'…' : p.name;
  return \`<g class="player-group" id="pg-\${team}-\${p.id}" data-team="\${team}" data-id="\${p.id}" transform="translate(\${p.x.toFixed(1)},\${p.y.toFixed(1)})" style="cursor:\${cursor}">\${ringEl}<circle class="player-bg" cx="0" cy="0" r="\${PLAYER_R}" fill="\${color}" \${highlightStroke}\${glowFilter}/><text x="0" y="1" fill="\${textClr}" font-size="11" font-family="Inter,sans-serif" font-weight="700" text-anchor="middle" dominant-baseline="middle" pointer-events="none">\${p.number}</text><text x="0" y="\${PLAYER_R+13}" fill="rgba(255,255,255,0.95)" font-size="9.5" font-family="Inter,sans-serif" font-weight="600" text-anchor="middle" pointer-events="none" style="text-shadow:0 1px 3px rgba(0,0,0,0.95)">\${name}</text></g>\`;
}

let drag = null;

function setupPlayerEvents() {
  document.querySelectorAll('.player-group').forEach(el => {
    el.addEventListener('mousedown', onPlayerMouseDown, { passive: false });
    el.addEventListener('mouseenter', onPlayerEnter);
    el.addEventListener('mouseleave', onPlayerLeave);
  });
}

function onPlayerMouseDown(e) {
  if (e.button !== 0) return;
  e.preventDefault(); e.stopPropagation();
  const team = e.currentTarget.dataset.team, id = e.currentTarget.dataset.id;
  if (AppState.passMode) { handlePassClick(team, id); return; }
  if (AppState.shotMode) { handleShotClick(team, id); return; }
  const svg = document.getElementById('field-svg');
  const pt = svgPoint(svg, e);
  const player = AppState.teams[team].players.find(p => p.id === id);
  if (!player) return;
  drag = { team, id, player, el: e.currentTarget, startX: player.x, startY: player.y, msx: pt.x, msy: pt.y, moved: false };
  e.currentTarget.style.cursor = 'grabbing';
  document.addEventListener('mousemove', onDragMove);
  document.addEventListener('mouseup', onDragEnd);
}

function onDragMove(e) {
  if (!drag) return;
  const svg = document.getElementById('field-svg'), pt = svgPoint(svg, e);
  const dx = pt.x - drag.msx, dy = pt.y - drag.msy;
  if (Math.abs(dx) > 2 || Math.abs(dy) > 2) drag.moved = true;
  if (!drag.moved) return;
  const F = FIELD;
  drag.player.x = clamp(drag.startX+dx, F.left+PLAYER_R, F.right-PLAYER_R);
  drag.player.y = clamp(drag.startY+dy, F.top+PLAYER_R, F.bottom-PLAYER_R);
  drag.el.setAttribute('transform', \`translate(\${drag.player.x.toFixed(1)},\${drag.player.y.toFixed(1)})\`);
  renderPasses();
}

function onDragEnd() {
  if (!drag) return;
  document.removeEventListener('mousemove', onDragMove);
  document.removeEventListener('mouseup', onDragEnd);
  if (drag.moved) saveState();
  drag.el.style.cursor = 'grab';
  drag = null;
}

function onPlayerEnter(e) {
  const team = e.currentTarget.dataset.team, id = e.currentTarget.dataset.id;
  if (AppState.passMode && AppState.passFlow.state === 'from') {
    if (AppState.passFlow.from.team === team && AppState.passFlow.from.id !== id) {
      const bg = e.currentTarget.querySelector('.player-bg');
      if (bg) { bg.setAttribute('stroke','rgba(255,255,255,0.9)'); bg.setAttribute('stroke-width','3'); }
    }
    return;
  }
  if (!AppState.passMode) showTooltip(e, team, id);
}

function onPlayerLeave(e) {
  hideTooltip();
  const bg = e.currentTarget.querySelector('.player-bg');
  if (bg) { bg.setAttribute('stroke','rgba(255,255,255,0.25)'); bg.setAttribute('stroke-width','1.5'); }
}

function showTooltip(e, team, id) {
  const player = AppState.teams[team].players.find(p => p.id === id);
  if (!player) return;
  const s = getPlayerStats(team, id), color = AppState.teams[team].color;
  const tip = document.getElementById('player-tooltip');
  tip.innerHTML = \`<div class="tip-header"><span class="tip-num" style="background:\${color};color:\${getContrastColor(color)}">\${player.number}</span><span class="tip-name">\${player.name}</span></div><div class="tip-pos">\${getLineLabel(player.line)}</div><div class="tip-grid"><div class="tip-stat"><div class="ts-val">\${s.total}</div><div class="ts-lbl">Pases</div></div><div class="tip-stat"><div class="ts-val green">\${s.complete}</div><div class="ts-lbl">✓</div></div><div class="tip-stat"><div class="ts-val red">\${s.intercepted}</div><div class="ts-lbl">✗</div></div><div class="tip-stat"><div class="ts-val">\${s.accuracy}%</div><div class="ts-lbl">Prec.</div></div></div>\${s.topTargets.length ? \`<div class="tip-targets">→ \${s.topTargets.join(' · ')}</div>\` : ''}\`;
  tip.classList.add('visible');
  positionTooltip(e, tip);
}

function positionTooltip(e, tip) {
  const tw = tip.offsetWidth;
  let x = e.clientX + 14, y = e.clientY - 8;
  if (x + tw > window.innerWidth - 8) x = e.clientX - tw - 14;
  if (y + tip.offsetHeight > window.innerHeight - 8) y = window.innerHeight - tip.offsetHeight - 8;
  tip.style.left = x + 'px'; tip.style.top = y + 'px';
}

function hideTooltip() { document.getElementById('player-tooltip').classList.remove('visible'); }

function svgPoint(svg, e) {
  const rect = svg.getBoundingClientRect();
  return { x: (e.clientX - rect.left) * (svg.viewBox.baseVal.width / rect.width), y: (e.clientY - rect.top) * (svg.viewBox.baseVal.height / rect.height) };
}

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

// ============================================================
// PASSES
// ============================================================
function handlePassClick(team, id) {
  const flow = AppState.passFlow;
  if (flow.state === 'idle') { flow.state = 'from'; flow.from = { team, id }; setStatusBar('from', team, id); renderPlayers(); return; }
  if (flow.state === 'from') {
    if (flow.from.team === team && flow.from.id === id) { cancelPassFlow(); return; }
    if (flow.from.team !== team) { flashStatusError('Los pases son entre jugadores del mismo equipo'); return; }
    flow.to = { team, id };
    if (AppState.layoutMode === 'heatmap') {
      flow.state = 'zone'; setStatusBar('zone', team, id);
      const fromP = AppState.teams[flow.from.team].players.find(p => p.id === flow.from.id);
      const toP = AppState.teams[flow.to.team].players.find(p => p.id === flow.to.id);
      if (fromP && toP) {
        const tl = document.getElementById('layer-temp-line');
        if (tl) tl.innerHTML = \`<line x1="\${fromP.x.toFixed(1)}" y1="\${fromP.y.toFixed(1)}" x2="\${toP.x.toFixed(1)}" y2="\${toP.y.toFixed(1)}" stroke="rgba(255,255,255,0.75)" stroke-width="2.5" stroke-dasharray="7,5" marker-end="url(#arrow-temp)"/>\`;
      }
      renderPlayers(); renderPanelsGrid();
    } else {
      flow.state = 'to'; flow.zone = getPlayerZone(team, id); showPassConfirmModal(flow.from, flow.to);
    }
  }
}

function setStatusBar(step, team, id) {
  const bar = document.getElementById('pass-status-bar'), text = document.getElementById('pass-status-text');
  bar.classList.remove('hidden'); text.style.color = '';
  if (step === 'from') { const p = AppState.teams[team].players.find(p => p.id === id); text.textContent = \`#\${p.number} \${p.name} (\${AppState.teams[team].name}) — seleccioná el receptor del pase\`; }
  else if (step === 'zone') { text.textContent = \`Pase seleccionado. Hacé clic en la zona del mapa de calor\`; }
}

function flashStatusError(msg) {
  const text = document.getElementById('pass-status-text');
  text.style.color = '#f87171'; text.textContent = '⚠ ' + msg;
  setTimeout(() => { text.style.color = ''; if (AppState.passFlow.from) setStatusBar('from', AppState.passFlow.from.team, AppState.passFlow.from.id); }, 2000);
}

function showPassConfirmModal(from, to) {
  const fp = AppState.teams[from.team].players.find(p => p.id === from.id);
  const tp = AppState.teams[to.team].players.find(p => p.id === to.id);
  const teamColor = AppState.teams[from.team].color, zone = AppState.passFlow.zone;
  document.getElementById('pass-confirm-description').innerHTML = \`<div style="display:flex;flex-direction:column;align-items:center;gap:8px;"><div><span class="pc-player" style="color:\${teamColor}">#\${fp.number} \${fp.name}</span><span class="pc-arrow">→</span><span class="pc-player" style="color:\${teamColor}">#\${tp.number} \${tp.name}</span></div><div style="font-size:12px;color:var(--text-3);font-weight:600;">Zona: <span style="color:#f59e0b;">\${zone}</span></div></div>\`;
  document.getElementById('pass-confirm-modal').classList.add('active');
}

function confirmPass(type) {
  const { from, to, zone } = AppState.passFlow;
  if (!from || !to) return;
  addPass(from.team, from.id, to.team, to.id, type, zone);
  closePassConfirmModal(); cancelPassFlow(); renderPasses(); updateStats(); updateRecentPasses();
  renderPanelsGrid();
}

function closePassConfirmModal() { document.getElementById('pass-confirm-modal').classList.remove('active'); }

function cancelPassFlow() {
  resetPassFlow(); closePassConfirmModal();
  document.getElementById('pass-status-bar').classList.add('hidden');
  clearTempLine(); renderPlayers();
  renderPanelsGrid();
}

function initTempLine(svg) {
  svg.addEventListener('mousemove', e => {
    if (AppState.passFlow.state === 'zone') return;
    if (AppState.passFlow.state !== 'from') { clearTempLine(); return; }
    const pt = svgPoint(svg, e), origin = AppState.passFlow.from;
    if (!origin) return;
    const player = AppState.teams[origin.team].players.find(p => p.id === origin.id);
    if (!player) return;
    document.getElementById('layer-temp-line').innerHTML = \`<line x1="\${player.x.toFixed(1)}" y1="\${player.y.toFixed(1)}" x2="\${pt.x.toFixed(1)}" y2="\${pt.y.toFixed(1)}" stroke="rgba(255,255,255,0.55)" stroke-width="2" stroke-dasharray="7,5" marker-end="url(#arrow-temp)"/>\`;
  });
}

function clearTempLine() { const el = document.getElementById('layer-temp-line'); if (el) el.innerHTML = ''; }

function renderPasses() {
  const layer = document.getElementById('layer-passes');
  if (!layer) return;
  const filters = AppState.filters, vis = getVisiblePlayers();
  const visIds = { home: new Set(vis.home.map(p => p.id)), away: new Set(vis.away.map(p => p.id)) };
  const filtered = AppState.passes.filter(p => {
    if (!filters.showPassesHome && p.fromTeam === 'home') return false;
    if (!filters.showPassesAway && p.fromTeam === 'away') return false;
    if (!filters.showComplete && p.type === 'complete') return false;
    if (!filters.showIntercepted && p.type === 'intercepted') return false;
    if (!visIds[p.fromTeam]?.has(p.fromId)) return false;
    if (!visIds[p.toTeam]?.has(p.toId)) return false;
    return true;
  });
  const groups = {};
  filtered.forEach(p => { const key = \`\${p.fromTeam}:\${p.fromId}→\${p.toTeam}:\${p.toId}:\${p.type}\`; if (!groups[key]) groups[key] = { p, count: 0 }; groups[key].count++; });
  let html = '';
  Object.values(groups).forEach(g => { html += buildArrow(g.p, g.count); });
  layer.innerHTML = html;
}

function buildArrow(pass, count) {
  const fromP = AppState.teams[pass.fromTeam].players.find(p => p.id === pass.fromId);
  const toP = AppState.teams[pass.toTeam].players.find(p => p.id === pass.toId);
  if (!fromP || !toP) return '';
  const complete = pass.type === 'complete', color = complete ? '#22c55e' : '#f87171', markerId = complete ? 'arrow-complete' : 'arrow-intercepted';
  const opacity = Math.min(0.40 + (count-1)*0.12, 0.88), sw = Math.min(1.5 + (count-1)*0.6, 5);
  const dx=toP.x-fromP.x, dy=toP.y-fromP.y, dist=Math.sqrt(dx*dx+dy*dy);
  if (dist < 1) return '';
  const ux=dx/dist, uy=dy/dist, r=PLAYER_R+5;
  const x1=fromP.x+ux*r, y1=fromP.y+uy*r, x2=toP.x-ux*(r+9), y2=toP.y-uy*(r+9);
  const label = count > 1 ? (() => { const mx=(x1+x2)/2-uy*11, my=(y1+y2)/2+ux*11; return \`<text x="\${mx.toFixed(1)}" y="\${my.toFixed(1)}" fill="\${color}" font-size="10.5" font-family="Inter,sans-serif" font-weight="800" text-anchor="middle" dominant-baseline="middle" opacity="\${Math.min(opacity+0.3,1)}" style="text-shadow:0 1px 3px rgba(0,0,0,0.95)">\${count}</text>\`; })() : '';
  return \`<g class="pass-arrow"><line x1="\${x1.toFixed(1)}" y1="\${y1.toFixed(1)}" x2="\${x2.toFixed(1)}" y2="\${y2.toFixed(1)}" stroke="\${color}" stroke-width="\${sw.toFixed(1)}" opacity="\${opacity.toFixed(2)}" marker-end="url(#\${markerId})"/>\${label}</g>\`;
}

// ============================================================
// SHOTS
// ============================================================
function setupShotModal() {
  document.getElementById('btn-shot-goal').addEventListener('click', () => confirmShot('goal'));
  document.getElementById('btn-shot-saved').addEventListener('click', () => confirmShot('saved'));
  document.getElementById('btn-shot-missed').addEventListener('click', () => confirmShot('missed'));
  document.getElementById('btn-shot-cancel').addEventListener('click', cancelShotFlow);
}

function handleShotClick(team, id) {
  const flow = AppState.shotFlow;
  if (flow.state === 'idle') { flow.state = 'spot'; flow.team = team; flow.playerId = id; setShotStatusBar('spot', team, id); renderPlayers(); }
}

function handleFieldClickForShot(pt) {
  const flow = AppState.shotFlow;
  if (flow.state !== 'spot') return;
  flow.x = pt.x; flow.y = pt.y; showShotConfirmModal(flow);
}

function setShotStatusBar(step, team, id) {
  const bar = document.getElementById('pass-status-bar'), text = document.getElementById('pass-status-text');
  bar.classList.remove('hidden'); text.style.color = '';
  if (step === 'player') { text.textContent = 'Modo Tiro: Seleccioná el jugador que remató'; }
  else if (step === 'spot') { const p = AppState.teams[team].players.find(p => p.id === id); text.textContent = \`Modo Tiro: #\${p.number} \${p.name} — haz click en el campo donde remató\`; }
}

function showShotConfirmModal(flow) {
  const teamColor = AppState.teams[flow.team].color, tname = AppState.teams[flow.team].name;
  document.getElementById('shot-confirm-description').innerHTML = \`<span class="pc-arrow">Remate del equipo <span style="color:\${teamColor}">\${tname}</span></span>\`;
  const playerSelect = document.getElementById('shot-player-select');
  const players = AppState.teams[flow.team].players;
  playerSelect.innerHTML = players.map(p => \`<option value="\${p.id}" \${p.id === flow.playerId ? 'selected' : ''}>#\${p.number} \${p.name}</option>\`).join('');
  if (players.length === 0) playerSelect.innerHTML = '<option value="">Sin jugadores ingresados</option>';
  document.getElementById('shot-confirm-modal').classList.add('active');
}

function confirmShot(type) {
  const flow = AppState.shotFlow, playerSelect = document.getElementById('shot-player-select');
  const selectedPlayerId = playerSelect.value;
  if (!selectedPlayerId) { alert('Por favor seleccioná el jugador.'); return; }
  AppState.shots.push({ id: Date.now()+'-'+Math.random().toString(36).slice(2), team: flow.team, playerId: selectedPlayerId, x: flow.x, y: flow.y, type, timestamp: Date.now() });
  closeShotConfirmModal(); cancelShotFlow(); saveState();
  renderPlayers(); renderPasses(); updateStats(); updateRecentPasses();
  renderPanelsGrid();
}

function closeShotConfirmModal() { document.getElementById('shot-confirm-modal').classList.remove('active'); }

function cancelShotFlow() {
  AppState.shotFlow = { state: 'idle', team: null, playerId: null };
  closeShotConfirmModal();
  if (!AppState.passMode && !AppState.shotMode) document.getElementById('pass-status-bar').classList.add('hidden');
  else if (AppState.shotMode) setShotStatusBar('player');
  renderPlayers();
}

function undoLastShot() { if (!AppState.shots.length) return false; AppState.shots.pop(); saveState(); return true; }

function bindShotMapEvents(team, svgEl) {
  if (!svgEl) return;
  svgEl.addEventListener('click', e => {
    if (e.target.closest('.shot-marker')) return;
    const pt = svgPoint(svgEl, e);
    let targetX = pt.x, targetY = pt.y;
    if (team === 'away') { const cx=350, cy=875; targetX=2*cx-targetX; targetY=2*cy-targetY; }
    AppState.shotFlow = { state: 'spot', team, playerId: null, x: targetX, y: targetY };
    showShotConfirmModal(AppState.shotFlow);
  });
}

function drawShotsFieldSVG(team) {
  const F=FIELD, lw=1.5, lc='rgba(255,255,255,0.35)', isHome=team==='home';
  const viewBox = isHome ? \`\${F.left-20} \${F.top-20} \${F.fieldW+40} \${F.fieldH/3+40}\` : \`\${F.left-20} \${F.bottom-F.fieldH/3-20} \${F.fieldW+40} \${F.fieldH/3+40}\`;
  const penL=F.midX-F.penAreaHalfW, gaL=F.midX-F.goalAreaHalfW, glL=F.midX-F.goalHalfW, r=F.cornerArcR;
  const d=F.penAreaH-F.penSpotDist, arcOffset=Math.sqrt(F.centerCircleR**2-d**2), arcX1=F.midX-arcOffset, arcX2=F.midX+arcOffset;
  let lines = isHome ? \`<path d="M \${F.left} \${F.top+F.fieldH/3} L \${F.left} \${F.top} L \${F.right} \${F.top} L \${F.right} \${F.top+F.fieldH/3}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/><rect x="\${penL}" y="\${F.top}" width="\${F.penAreaHalfW*2}" height="\${F.penAreaH}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/><rect x="\${gaL}" y="\${F.top}" width="\${F.goalAreaHalfW*2}" height="\${F.goalAreaH}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/><circle cx="\${F.midX}" cy="\${F.top+F.penSpotDist}" r="3" fill="\${lc}"/><path d="M \${arcX1} \${F.top+F.penAreaH} A \${F.centerCircleR} \${F.centerCircleR} 0 0 1 \${arcX2} \${F.top+F.penAreaH}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/><rect x="\${glL}" y="\${F.top-F.goalDepth}" width="\${F.goalHalfW*2}" height="\${F.goalDepth}" fill="rgba(255,255,255,0.02)" stroke="\${lc}" stroke-width="\${lw}"/><path d="M \${F.left+r} \${F.top} A \${r} \${r} 0 0 1 \${F.left} \${F.top+r}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/><path d="M \${F.right-r} \${F.top} A \${r} \${r} 0 0 0 \${F.right} \${F.top+r}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/>\`
    : \`<path d="M \${F.left} \${F.bottom-F.fieldH/3} L \${F.left} \${F.bottom} L \${F.right} \${F.bottom} L \${F.right} \${F.bottom-F.fieldH/3}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/><rect x="\${penL}" y="\${F.bottom-F.penAreaH}" width="\${F.penAreaHalfW*2}" height="\${F.penAreaH}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/><rect x="\${gaL}" y="\${F.bottom-F.goalAreaH}" width="\${F.goalAreaHalfW*2}" height="\${F.goalAreaH}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/><circle cx="\${F.midX}" cy="\${F.bottom-F.penSpotDist}" r="3" fill="\${lc}"/><path d="M \${arcX1} \${F.bottom-F.penAreaH} A \${F.centerCircleR} \${F.centerCircleR} 0 0 0 \${arcX2} \${F.bottom-F.penAreaH}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/><rect x="\${glL}" y="\${F.bottom}" width="\${F.goalHalfW*2}" height="\${F.goalDepth}" fill="rgba(255,255,255,0.02)" stroke="\${lc}" stroke-width="\${lw}"/><path d="M \${F.right-r} \${F.bottom} A \${r} \${r} 0 0 1 \${F.right} \${F.bottom-r}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/><path d="M \${F.left+r} \${F.bottom} A \${r} \${r} 0 0 0 \${F.left} \${F.bottom-r}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/>\`;
  const teamShots = AppState.shots.filter(s => s.team === team);
  let markers = '';
  teamShots.forEach(s => {
    let color = s.type === 'goal' ? '#10b981' : s.type === 'saved' ? '#f59e0b' : '#f43f5e';
    const p = AppState.teams[team].players.find(pl => pl.id === s.playerId), num = p ? p.number : '';
    const rotateAttr = !isHome ? 'transform="rotate(180)"' : '';
    markers += \`<g class="shot-marker" transform="translate(\${s.x.toFixed(1)},\${s.y.toFixed(1)})"><circle cx="0" cy="0" r="14" fill="\${color}" fill-opacity="0.2" stroke="\${color}" stroke-width="2"/><circle cx="0" cy="0" r="10" fill="\${color}" fill-opacity="0.8"/><g \${rotateAttr}><text x="0" y="1" fill="#fff" font-size="8.5" font-family="Inter,sans-serif" font-weight="800" text-anchor="middle" dominant-baseline="middle">\${num}</text></g></g>\`;
  });
  const tname=AppState.teams[team].name, tcolor=AppState.teams[team].color;
  const labelY = isHome ? F.top+F.fieldH/3-20 : F.bottom-F.fieldH/3+30;
  const titleTransform = !isHome ? \`transform="rotate(180, 350, \${labelY})"\` : '';
  return \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="\${viewBox}" preserveAspectRatio="xMidYMid meet"><g \${!isHome ? \`transform="rotate(180, 350, \${690+370/2})"\` : ''}><rect x="\${F.left}" y="\${isHome ? F.top : F.bottom-F.fieldH/3}" width="\${F.fieldW}" height="\${F.fieldH/3}" fill="url(#grass-stripes)"/><rect x="\${F.left}" y="\${isHome ? F.top : F.bottom-F.fieldH/3}" width="\${F.fieldW}" height="\${F.fieldH/3}" fill="url(#field-vignette)" opacity="0.6"/>\${lines}\${markers}</g><g \${titleTransform}><text x="\${F.midX}" y="\${labelY}" fill="rgba(255,255,255,0.25)" font-size="13" font-family="Inter,sans-serif" font-weight="800" text-anchor="middle" letter-spacing="2">ARCO RIVAL - ATAQUE DE <tspan fill="\${tcolor}">\${tname.toUpperCase()}</tspan></text></g></svg>\`;
}

// ============================================================
// STATS
// ============================================================
function getPlayerStats(team, id) {
  const passes = AppState.passes.filter(p => p.fromTeam === team && p.fromId === id);
  const total=passes.length, complete=passes.filter(p => p.type==='complete').length, intercepted=total-complete;
  const accuracy = total > 0 ? Math.round(complete/total*100) : 0;
  const tc = {};
  passes.forEach(p => { const k=\`\${p.toTeam}|\${p.toId}\`; tc[k]=(tc[k]||0)+1; });
  const topTargets = Object.entries(tc).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([k]) => {
    const [t,pid]=k.split('|'), pl=AppState.teams[t].players.find(p=>p.id===pid);
    return pl ? \`#\${pl.number} \${pl.name.split(' ')[0]}\` : '?';
  });
  return { total, complete, intercepted, accuracy, topTargets };
}

function getTeamStats(team) {
  const passes=AppState.passes.filter(p=>p.fromTeam===team);
  const total=passes.length, complete=passes.filter(p=>p.type==='complete').length;
  return { total, complete, intercepted:total-complete, accuracy: total>0?Math.round(complete/total*100):0 };
}

function updateStats() { updateTeamStats(); updatePlayerStats(); updateConnectionsStats(); }

function updateTeamStats() {
  const hs=getTeamStats('home'), as_=getTeamStats('away'), h=AppState.teams.home, a=AppState.teams.away;
  const barHtml = (stats, team) => \`<div class="ts-card"><div class="ts-header"><span class="ts-dot" style="background:\${team.color}"></span><span class="ts-name">\${team.name}</span><span class="ts-total">\${stats.total} pases</span></div><div class="ts-bar-row"><span class="ts-acc">\${stats.accuracy}%</span><div class="ts-bar"><div class="ts-fill" style="width:\${stats.accuracy}%;background:\${team.color}"></div></div></div><div class="ts-pills"><span class="pill complete">✓ \${stats.complete}</span><span class="pill intercepted">✗ \${stats.intercepted}</span></div></div>\`;
  const totalPasses=hs.total+as_.total||1, hPct=Math.round(hs.total/totalPasses*100);
  document.getElementById('tab-team').innerHTML = \`\${barHtml(hs,h)}\${barHtml(as_,a)}<div class="comparison-block"><div class="comp-label">Posesión de pases</div><div class="comp-bar"><div class="comp-seg" style="flex:\${hs.total||1};background:\${h.color}">\${hs.total>0?hPct+'%':''}</div><div class="comp-seg" style="flex:\${as_.total||1};background:\${a.color}">\${as_.total>0?(100-hPct)+'%':''}</div></div><div class="comp-names"><span style="color:\${h.color}">\${h.name}</span><span style="color:\${a.color}">\${a.name}</span></div></div>\`;
}

function updatePlayerStats() {
  const activeFlt = document.querySelector('.pfilt-btn.active')?.dataset.filter || 'all';
  const teams = activeFlt === 'all' ? ['home','away'] : [activeFlt];
  let html = '';
  teams.forEach(team => {
    const t=AppState.teams[team], sorted=[...t.players].sort((a,b)=>getPlayerStats(team,b.id).total-getPlayerStats(team,a.id).total);
    sorted.forEach(p => {
      const s=getPlayerStats(team,p.id), tc=getContrastColor(t.color);
      html += \`<div class="ps-row"><div class="ps-badge" style="background:\${t.color};color:\${tc}">\${p.number}</div><div class="ps-info"><div class="ps-name">\${p.name}</div><div class="ps-line">\${getLineLabel(p.line)}</div></div><div class="ps-data"><div class="ps-acc">\${s.accuracy}%</div><div class="ps-counts">\${s.complete}✓ \${s.intercepted}✗</div></div><div class="ps-minibar"><div class="ps-minifill" style="width:\${s.accuracy}%;background:\${t.color}"></div></div>\${s.topTargets.length ? \`<div class="ps-targets">→ \${s.topTargets.join(', ')}</div>\` : ''}</div>\`;
    });
  });
  document.getElementById('player-stats-content').innerHTML = html || '<p class="empty-state">Sin datos aún</p>';
}

function updateConnectionsStats() {
  const conns = {};
  AppState.passes.forEach(p => {
    const key=\`\${p.fromTeam}:\${p.fromId}→\${p.toTeam}:\${p.toId}\`;
    if (!conns[key]) conns[key]={fromTeam:p.fromTeam,fromId:p.fromId,toTeam:p.toTeam,toId:p.toId,total:0,complete:0};
    conns[key].total++;
    if (p.type==='complete') conns[key].complete++;
  });
  const sorted=Object.values(conns).sort((a,b)=>b.total-a.total).slice(0,12);
  let html='';
  sorted.forEach(c => {
    const fp=AppState.teams[c.fromTeam].players.find(p=>p.id===c.fromId);
    const tp=AppState.teams[c.toTeam].players.find(p=>p.id===c.toId);
    if (!fp||!tp) return;
    const acc=Math.round(c.complete/c.total*100), color=AppState.teams[c.fromTeam].color;
    html += \`<div class="conn-row"><div class="conn-names"><span style="color:\${color}">#\${fp.number} \${fp.name.split(' ')[0]}</span><span class="conn-arr">→</span><span style="color:\${color}">#\${tp.number} \${tp.name.split(' ')[0]}</span></div><div class="conn-bar"><div class="conn-fill" style="width:\${acc}%;background:\${color}"></div></div><div class="conn-meta"><span class="cn-total">\${c.total}p</span><span class="cn-acc">\${acc}%</span></div></div>\`;
  });
  document.getElementById('connections-content').innerHTML = html || '<p class="empty-state">Sin pases registrados</p>';
}

function updateRecentPasses() {
  const recent=AppState.passes.slice(-6).reverse(), el=document.getElementById('recent-passes');
  if (!recent.length) { el.innerHTML='<p class="empty-state">Sin pases aún</p>'; return; }
  el.innerHTML = recent.map(p => {
    const fp=AppState.teams[p.fromTeam].players.find(pl=>pl.id===p.fromId);
    const tp=AppState.teams[p.toTeam].players.find(pl=>pl.id===p.toId);
    if (!fp||!tp) return '';
    const color=AppState.teams[p.fromTeam].color, cls=p.type==='complete'?'rp-ok':'rp-err', icon=p.type==='complete'?'✓':'✗';
    return \`<div class="rp-item \${cls}"><span class="rp-icon">\${icon}</span><span class="rp-text" style="color:\${color}">#\${fp.number}→#\${tp.number}</span><span class="rp-names">\${fp.name.split(' ')[0]} → \${tp.name.split(' ')[0]}</span></div>\`;
  }).join('');
}

// ============================================================
// EXPORT
// ============================================================
function exportJSON() {
  const data = { meta:{exportDate:new Date().toISOString(),version:'1.0',app:'Mapa de Pases'}, teams:AppState.teams, passes:AppState.passes, stats:{home:getTeamStats('home'),away:getTeamStats('away')} };
  download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}), \`mapa-pases-\${datestamp()}.json\`);
}

function exportCSV() {
  const rows=[['Equipo','Desde_Num','Desde_Nombre','Hacia_Num','Hacia_Nombre','Tipo','Timestamp']];
  AppState.passes.forEach(p => {
    const fp=AppState.teams[p.fromTeam].players.find(pl=>pl.id===p.fromId);
    const tp=AppState.teams[p.toTeam].players.find(pl=>pl.id===p.toId);
    rows.push([AppState.teams[p.fromTeam].name, fp?.number??'', fp?.name??'', tp?.number??'', tp?.name??'', p.type==='complete'?'Completado':'Interceptado', new Date(p.timestamp).toISOString()]);
  });
  const csv='\\uFEFF'+rows.map(r=>r.map(v=>\`"\${String(v).replace(/"/g,'""')}"\`).join(',')).join('\\r\\n');
  download(new Blob([csv],{type:'text/csv;charset=utf-8'}), \`mapa-pases-\${datestamp()}.csv\`);
}

function exportPNG() {
  const svg=document.getElementById('field-svg'), svgData=new XMLSerializer().serializeToString(svg);
  const canvas=document.createElement('canvas'), rect=svg.getBoundingClientRect(), scale=2;
  canvas.width=rect.width*scale; canvas.height=rect.height*scale;
  const ctx=canvas.getContext('2d'); ctx.scale(scale,scale);
  const blob=new Blob([svgData],{type:'image/svg+xml;charset=utf-8'}), url=URL.createObjectURL(blob), img=new Image();
  img.onload=()=>{ ctx.fillStyle='#0c1820'; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.drawImage(img,0,0,rect.width,rect.height); URL.revokeObjectURL(url); canvas.toBlob(b=>download(b,\`mapa-pases-\${datestamp()}.png\`),'image/png'); };
  img.src=url;
}

function download(blob, filename) {
  const url=URL.createObjectURL(blob), a=Object.assign(document.createElement('a'),{href:url,download:filename});
  document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(()=>URL.revokeObjectURL(url),2000);
}

function datestamp() { return new Date().toISOString().slice(0,10); }

// ============================================================
// SETUP MODAL
// ============================================================
let setupStep = 1;
function showSetupModal() { goToStep(1); document.getElementById('setup-modal').classList.add('active'); }
function hideSetupModal() { document.getElementById('setup-modal').classList.remove('active'); }

function goToStep(n) {
  setupStep=n;
  document.querySelectorAll('.setup-step').forEach(el=>el.classList.remove('active'));
  document.getElementById(\`ss-\${n}\`).classList.add('active');
  document.querySelectorAll('.step-indicator').forEach(el => { const s=+el.dataset.step; el.classList.toggle('active',s===n); el.classList.toggle('done',s<n); });
}

function buildPlayerTable(team) {
  const formKey=document.getElementById(\`\${team}-formation\`).value;
  const formDef=FORMATION_DEFS[formKey]||FORMATION_DEFS['4-4-2'];
  const existing=AppState.teams[team].players;
  const tbody=document.getElementById(\`\${team}-tbody\`);
  tbody.innerHTML=formDef.map((pos,i)=>{
    const saved=existing[i]||{};
    return \`<tr><td class="td-pos">\${i+1}</td><td><input class="pi" type="number" min="1" max="99" value="\${saved.number??[1,2,3,4,5,6,7,8,9,10,11][i]??i+1}" data-i="\${i}" data-f="number" placeholder="N°"></td><td><input class="pi pi-name" type="text" value="\${saved.name??''}" data-i="\${i}" data-f="name" placeholder="Nombre del jugador"></td><td class="td-line">\${getLineLabel(pos.line)}</td></tr>\`;
  }).join('');
}

function collectPlayers(team) {
  const formKey=document.getElementById(\`\${team}-formation\`).value;
  const formDef=FORMATION_DEFS[formKey];
  return Array.from(document.querySelectorAll(\`#\${team}-tbody tr\`)).map((row,i)=>{
    const numEl=row.querySelector('[data-f="number"]'), nameEl=row.querySelector('[data-f="name"]');
    const pos=formDef[i], coords=relToSVG(pos.relX,pos.relY,team);
    return { id:\`\${team}-\${i}\`, number:parseInt(numEl?.value)||(i+1), name:nameEl?.value.trim()||\`Jugador \${i+1}\`, line:pos.line, x:coords.x, y:coords.y };
  });
}

function setupSetupModal() {
  document.getElementById('btn-next-1').addEventListener('click', () => {
    AppState.teams.home.name=document.getElementById('home-name').value.trim()||'Local';
    AppState.teams.home.color=document.getElementById('home-color').value;
    AppState.teams.home.formation=document.getElementById('home-formation').value;
    AppState.teams.away.name=document.getElementById('away-name').value.trim()||'Visitante';
    AppState.teams.away.color=document.getElementById('away-color').value;
    AppState.teams.away.formation=document.getElementById('away-formation').value;
    document.getElementById('step2-title').textContent=AppState.teams.home.name;
    document.getElementById('step2-title').style.color=AppState.teams.home.color;
    buildPlayerTable('home'); goToStep(2);
  });
  document.getElementById('btn-next-2').addEventListener('click', () => {
    document.getElementById('step3-title').textContent=AppState.teams.away.name;
    document.getElementById('step3-title').style.color=AppState.teams.away.color;
    buildPlayerTable('away'); goToStep(3);
  });
  document.getElementById('btn-finish').addEventListener('click', () => {
    AppState.teams.home.players=collectPlayers('home');
    AppState.teams.away.players=collectPlayers('away');
    AppState.setupDone=true; hideSetupModal(); initMainApp(); saveState();
  });
  document.getElementById('btn-back-2').addEventListener('click', ()=>goToStep(1));
  document.getElementById('btn-back-3').addEventListener('click', ()=>goToStep(2));
  document.querySelectorAll('.color-swatch').forEach(btn => {
    btn.addEventListener('click', ()=>document.getElementById(\`\${btn.dataset.team}-color\`).value=btn.dataset.color);
  });
  document.getElementById('btn-setup').addEventListener('click', () => {
    document.getElementById('home-name').value=AppState.teams.home.name;
    document.getElementById('home-color').value=AppState.teams.home.color;
    document.getElementById('home-formation').value=AppState.teams.home.formation;
    document.getElementById('away-name').value=AppState.teams.away.name;
    document.getElementById('away-color').value=AppState.teams.away.color;
    document.getElementById('away-formation').value=AppState.teams.away.formation;
    showSetupModal();
  });
  document.getElementById('btn-reset-match').addEventListener('click', () => {
    if (!AppState.passes.length && !AppState.teams.home.players.length) { showSetupModal(); return; }
    if (confirm('¿Comenzar un nuevo partido? Se borrarán todos los datos.')) {
      AppState.passes=[]; AppState.shots=[];
      AppState.teams.home={name:'Local',color:'#3b82f6',formation:'4-4-2',players:[]};
      AppState.teams.away={name:'Visitante',color:'#ef4444',formation:'4-4-2',players:[]};
      AppState.passMode=false; AppState.passFlow={state:'idle',from:null};
      AppState.shotMode=false; AppState.shotFlow={state:'idle',team:null,playerId:null};
      AppState.setupDone=false; AppState.filters={showPassesHome:true,showPassesAway:true,showComplete:true,showIntercepted:true};
      AppState.viewMode='full'; AppState.layoutMode='simple';
      cancelPassFlow(); clearSavedState();
      document.getElementById('home-name').value='Local'; document.getElementById('home-color').value='#3b82f6'; document.getElementById('home-formation').value='4-4-2';
      document.getElementById('away-name').value='Visitante'; document.getElementById('away-color').value='#ef4444'; document.getElementById('away-formation').value='4-4-2';
      const passBtn=document.getElementById('btn-pass-mode');
      if (passBtn) { passBtn.classList.remove('recording'); passBtn.innerHTML='<span class="rdot"></span>Pase'; }
      renderPlayers(); renderPasses(); updateStats(); updateRecentPasses(); updateLayoutUI(); renderPanelsGrid();
      showSetupModal();
    }
  });
}

function initMainApp() {
  updateHeader(); updateFieldLabels();
  const hf=document.getElementById('home-formation-select'), af=document.getElementById('away-formation-select');
  if (hf) hf.value=AppState.teams.home.formation;
  if (af) af.value=AppState.teams.away.formation;
  renderPanelsGrid(); updateStats(); updateRecentPasses(); updateViewUI(); updateLayoutUI();
}

// ============================================================
// APP — Main
// ============================================================
function updateHeader() {
  const h=AppState.teams.home, a=AppState.teams.away;
  setText('hdr-home', h.name, h.color); setText('hdr-away', a.name, a.color);
  setText('home-formation-label', h.name, h.color); setText('away-formation-label', a.name, a.color);
  setText('tact-home-label', h.name, h.color); setText('tact-away-label', a.name, a.color);
}

function setText(id, text, color) { const el=document.getElementById(id); if (!el) return; el.textContent=text; if (color) el.style.color=color; }

function setupPassModeBtn() {
  const btn=document.getElementById('btn-pass-mode');
  if (!btn) return;
  btn.addEventListener('click', () => {
    if (AppState.shotMode) toggleShotMode(false);
    AppState.passMode=!AppState.passMode;
    btn.classList.toggle('recording',AppState.passMode);
    btn.innerHTML=AppState.passMode?'<span class="rdot active"></span>Grabando...':'<span class="rdot"></span>Pase';
    const fieldSvg=document.getElementById('field-svg');
    if (fieldSvg) fieldSvg.classList.toggle('pass-mode',AppState.passMode);
    if (!AppState.passMode) cancelPassFlow();
    renderPlayers();
  });
}

function setupShotModeBtn() {
  const btn=document.getElementById('btn-shot-mode');
  if (!btn) return;
  btn.addEventListener('click', () => {
    if (AppState.passMode) {
      AppState.passMode=false;
      const passBtn=document.getElementById('btn-pass-mode');
      if (passBtn) { passBtn.classList.remove('recording'); passBtn.innerHTML='<span class="rdot"></span>Pase'; }
      cancelPassFlow();
    }
    AppState.shotMode=!AppState.shotMode;
    btn.classList.toggle('recording',AppState.shotMode);
    btn.innerHTML=AppState.shotMode?'<span class="sdot active"></span>Grabando...':'<span class="sdot"></span>Tiro';
    const fieldSvg=document.getElementById('field-svg');
    if (fieldSvg) fieldSvg.classList.toggle('pass-mode',AppState.shotMode);
    if (AppState.shotMode) setShotStatusBar('player'); else cancelShotFlow();
    renderPlayers();
  });
}

function toggleShotMode(active) {
  AppState.shotMode=active;
  const btn=document.getElementById('btn-shot-mode');
  if (!btn) return;
  btn.classList.toggle('recording',active);
  btn.innerHTML=active?'<span class="sdot active"></span>Grabando...':'<span class="sdot"></span>Tiro';
  const fieldSvg=document.getElementById('field-svg');
  if (fieldSvg) fieldSvg.classList.toggle('pass-mode',active);
  if (active) setShotStatusBar('player'); else cancelShotFlow();
}

function setupLayoutButtons() {
  document.querySelectorAll('.layout-btn').forEach(btn => btn.addEventListener('click', ()=>setLayoutMode(btn.dataset.layout)));
}

function setLayoutMode(mode) { AppState.layoutMode=mode; updateLayoutUI(); saveState(); renderPanelsGrid(); }

function updateLayoutUI() {
  document.querySelectorAll('.layout-btn').forEach(btn => btn.classList.toggle('active',btn.dataset.layout===AppState.layoutMode));
}

function setupFormationSelects() {
  ['home','away'].forEach(team => {
    const el=document.getElementById(\`\${team}-formation-select\`);
    if (!el) return;
    el.value=AppState.teams[team].formation;
    el.addEventListener('change', ()=>{ applyFormation(team,el.value); renderPlayers(); renderPasses(); });
  });
}

function setupPassModal() {
  document.getElementById('btn-pass-complete').addEventListener('click', ()=>confirmPass('complete'));
  document.getElementById('btn-pass-intercepted').addEventListener('click', ()=>confirmPass('intercepted'));
  document.getElementById('btn-pass-cancel').addEventListener('click', cancelPassFlow);
}

function setupUndo() { document.getElementById('btn-undo').addEventListener('click', doUndo); }
function doUndo() {
  const lastPass=AppState.passes[AppState.passes.length-1], lastShot=AppState.shots[AppState.shots.length-1];
  let didUndo=false;
  if (lastPass&&lastShot) { didUndo=lastPass.timestamp>lastShot.timestamp?undoLastPass():undoLastShot(); }
  else if (lastPass) { didUndo=undoLastPass(); }
  else if (lastShot) { didUndo=undoLastShot(); }
  if (didUndo) { renderPlayers(); renderPasses(); updateStats(); updateRecentPasses(); renderPanelsGrid(); }
}

function setupFilters() {
  const map={'chk-home':'showPassesHome','chk-away':'showPassesAway','chk-complete':'showComplete','chk-intercepted':'showIntercepted'};
  Object.entries(map).forEach(([id,key]) => {
    const el=document.getElementById(id);
    if (!el) return;
    el.checked=AppState.filters[key]??true;
    el.addEventListener('change', ()=>{ AppState.filters[key]=el.checked; renderPasses(); saveState(); renderPanelsGrid(); });
  });
}

function setupStatsTabs() {
  document.querySelectorAll('.stats-tab').forEach(tab => {
    tab.addEventListener('click', ()=>{
      document.querySelectorAll('.stats-tab').forEach(t=>t.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(c=>c.classList.remove('active'));
      tab.classList.add('active'); document.getElementById(\`tab-\${tab.dataset.tab}\`).classList.add('active');
    });
  });
}

function setupPlayerFilter() {
  document.querySelectorAll('.pfilt-btn').forEach(btn => {
    btn.addEventListener('click', ()=>{ document.querySelectorAll('.pfilt-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); updatePlayerStats(); });
  });
}

function setupExport() {
  document.getElementById('btn-export-json').addEventListener('click', exportJSON);
  document.getElementById('btn-export-csv').addEventListener('click', exportCSV);
  document.getElementById('btn-export-png').addEventListener('click', exportPNG);
}

function setupCancelBtn() {
  document.getElementById('btn-cancel-pass').addEventListener('click', ()=>{ cancelPassFlow(); cancelShotFlow(); });
}

function setupKeyboard() {
  document.addEventListener('keydown', e => {
    if (e.target.matches('input, textarea, select')) return;
    if (e.key==='Escape') {
      cancelPassFlow(); cancelShotFlow();
      if (AppState.passMode) { AppState.passMode=false; const btn=document.getElementById('btn-pass-mode'); if(btn){btn.classList.remove('recording');btn.innerHTML='<span class="rdot"></span>Pase';} const fieldSvg=document.getElementById('field-svg'); if(fieldSvg) fieldSvg.classList.remove('pass-mode'); renderPlayers(); }
      if (AppState.shotMode) { toggleShotMode(false); renderPlayers(); }
    }
    if ((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z') { e.preventDefault(); doUndo(); }
    if (!e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='p') { const btn=document.getElementById('btn-pass-mode'); if(btn)btn.click(); }
    if (!e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='t') { const btn=document.getElementById('btn-shot-mode'); if(btn)btn.click(); }
  });
}

function renderPanelsGrid() {
  const grid=document.getElementById('panels-grid');
  if (!grid) return;
  grid.className=\`panels-grid layout-\${AppState.layoutMode}\`;
  let html='';
  if (AppState.layoutMode==='simple') {
    html=\`<div class="split-panel" data-type="main"><div class="panel-header"><span class="panel-title">📺 Pizarra Principal</span></div><div class="panel-body" id="panel-body-main"></div></div>\`;
  } else if (AppState.layoutMode==='heatmap') {
    html=\`<div class="split-panel" data-type="main"><div class="panel-header"><span class="panel-title">📺 Pizarra Principal</span></div><div class="panel-body" id="panel-body-main"></div></div><div class="split-panel" data-type="heatmap"><div class="panel-header"><span class="panel-title">🔥 Mapa de Calor (Pases)</span></div><div class="panel-body" id="panel-body-heatmap"></div></div>\`;
  } else if (AppState.layoutMode==='shots') {
    const homeName=AppState.teams.home.name, awayName=AppState.teams.away.name, homeColor=AppState.teams.home.color, awayColor=AppState.teams.away.color;
    html=\`<div class="split-panel" data-type="main"><div class="panel-header"><span class="panel-title">📺 Pizarra Principal</span></div><div class="panel-body" id="panel-body-main"></div></div><div class="shots-split-column"><div class="split-panel" data-type="shots-home"><div class="panel-header"><span class="panel-title">🎯 Tiros - <span style="color:\${homeColor}">\${homeName}</span></span></div><div class="panel-body" id="panel-body-shots-home"></div></div><div class="split-panel" data-type="shots-away"><div class="panel-header"><span class="panel-title">🎯 Tiros - <span style="color:\${awayColor}">\${awayName}</span></span></div><div class="panel-body" id="panel-body-shots-away"></div></div></div>\`;
  }
  grid.innerHTML=html;
  const mainBody=document.getElementById('panel-body-main');
  if (mainBody) {
    mainBody.innerHTML=\`<svg id="field-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 1060" preserveAspectRatio="xMidYMid meet"><g id="layer-grass"></g><g id="layer-field-lines"></g><g id="layer-passes"></g><g id="layer-temp-line"></g><g id="layer-players"></g></svg>\`;
    drawField(); renderPlayers(); renderPasses();
    const fieldSvg=document.getElementById('field-svg');
    initTempLine(fieldSvg);
    fieldSvg.addEventListener('click', e => {
      if (e.target.closest('.player-group')) return;
      if (AppState.shotMode && AppState.shotFlow.state==='spot') { handleFieldClickForShot(svgPoint(fieldSvg,e)); }
    });
    if (AppState.passMode) fieldSvg.classList.add('pass-mode');
    if (AppState.shotMode) fieldSvg.classList.add('pass-mode');
  }
  if (AppState.layoutMode==='heatmap') {
    const heatmapBody=document.getElementById('panel-body-heatmap');
    if (heatmapBody) {
      heatmapBody.innerHTML=generateHeatmapSVG();
      const heatmapSvg=document.getElementById('heatmap-svg');
      if (heatmapSvg) {
        heatmapSvg.querySelectorAll('.heatmap-zone').forEach(zoneEl => {
          zoneEl.addEventListener('click', e=>handleHeatmapZoneClick(parseInt(zoneEl.dataset.col),parseInt(zoneEl.dataset.row)));
        });
      }
    }
  }
  if (AppState.layoutMode==='shots') {
    const shotsHomeBody=document.getElementById('panel-body-shots-home');
    const shotsAwayBody=document.getElementById('panel-body-shots-away');
    if (shotsHomeBody) { shotsHomeBody.innerHTML=drawShotsFieldSVG('home'); bindShotMapEvents('home',shotsHomeBody.querySelector('svg')); }
    if (shotsAwayBody) { shotsAwayBody.innerHTML=drawShotsFieldSVG('away'); bindShotMapEvents('away',shotsAwayBody.querySelector('svg')); }
  }
}

function generateHeatmapSVG() {
  const F=FIELD, lw=1.5, lc='rgba(255,255,255,0.15)';
  const vis=getVisiblePlayers(), visIds={home:new Set(vis.home.map(p=>p.id)),away:new Set(vis.away.map(p=>p.id))};
  const filters=AppState.filters;
  const filteredPasses=AppState.passes.filter(p=>{
    if(!filters.showPassesHome&&p.fromTeam==='home')return false;
    if(!filters.showPassesAway&&p.fromTeam==='away')return false;
    if(!filters.showComplete&&p.type==='complete')return false;
    if(!filters.showIntercepted&&p.type==='intercepted')return false;
    if(!visIds[p.fromTeam]?.has(p.fromId))return false;
    if(!visIds[p.toTeam]?.has(p.toId))return false;
    return true;
  });
  const zoneCounts={};
  filteredPasses.forEach(p=>{const zoneName=p.zone||getPlayerZone(p.toTeam,p.toId);zoneCounts[zoneName]=(zoneCounts[zoneName]||0)+1;});
  const maxCount=Math.max(...Object.values(zoneCounts),1), colWidth=F.fieldW/3, rowHeight=F.fieldH/4;
  let zonesHTML='';
  for (let r=0;r<4;r++) for (let c=0;c<3;c++) {
    const x=F.left+c*colWidth, y=F.top+r*rowHeight;
    const homeZoneName=getZoneName(c,r,'home'), awayZoneName=getZoneName(c,r,'away');
    const homeCount=AppState.passes.filter(p=>p.fromTeam==='home'&&(p.zone===homeZoneName||(!p.zone&&getPlayerZone('home',p.toId)===homeZoneName))).length;
    const awayCount=AppState.passes.filter(p=>p.fromTeam==='away'&&(p.zone===awayZoneName||(!p.zone&&getPlayerZone('away',p.toId)===awayZoneName))).length;
    let cellCount=0;
    if(filters.showPassesHome) cellCount+=homeCount;
    if(filters.showPassesAway) cellCount+=awayCount;
    const intensity=cellCount/maxCount, fill=cellCount>0?\`rgba(249,115,22,\${0.08+0.45*intensity})\`:'transparent';
    const isSelectingZone=AppState.passFlow.state==='zone', activeClass=isSelectingZone?'active-target':'';
    zonesHTML+=\`<g class="heatmap-zone-group" data-col="\${c}" data-row="\${r}"><rect class="heatmap-zone \${activeClass}" x="\${x}" y="\${y}" width="\${colWidth}" height="\${rowHeight}" fill="\${fill}" data-col="\${c}" data-row="\${r}"/>\${cellCount>0?\`<rect x="\${x+colWidth/2-14}" y="\${y+rowHeight/2-10}" width="28" height="20" rx="4" fill="rgba(0,0,0,0.5)" pointer-events="none"/><text x="\${x+colWidth/2}" y="\${y+rowHeight/2+1}" fill="#f97316" font-size="11.5" font-family="Inter,sans-serif" font-weight="800" text-anchor="middle" dominant-baseline="middle" pointer-events="none">\${cellCount}</text>\`:''}<text x="\${x+8}" y="\${y+16}" fill="rgba(255,255,255,0.22)" font-size="8.5" font-family="Inter,sans-serif" font-weight="700" pointer-events="none">\${homeZoneName}</text></g>\`;
  }
  return \`<svg id="heatmap-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 1060" preserveAspectRatio="xMidYMid meet"><rect x="0" y="0" width="\${F.svgW}" height="\${F.svgH}" fill="#05070a"/><rect x="\${F.left}" y="\${F.top}" width="\${F.fieldW}" height="\${F.fieldH}" fill="url(#grass-stripes)"/><rect x="\${F.left}" y="\${F.top}" width="\${F.fieldW}" height="\${F.fieldH}" fill="url(#field-vignette)" opacity="0.6"/><rect x="\${F.left}" y="\${F.top}" width="\${F.fieldW}" height="\${F.fieldH}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/><line x1="\${F.left}" y1="\${F.midY}" x2="\${F.right}" y2="\${F.midY}" stroke="\${lc}" stroke-width="\${lw}"/><circle cx="\${F.midX}" cy="\${F.midY}" r="\${F.centerCircleR}" fill="none" stroke="\${lc}" stroke-width="\${lw}"/>\${zonesHTML}</svg>\`;
}

function handleHeatmapZoneClick(col, row) {
  const flow=AppState.passFlow; if (flow.state!=='zone') return;
  flow.zone=getZoneName(col,row,flow.from.team); showPassConfirmModal(flow.from,flow.to);
}

// ============================================================
// BOOT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  setupSetupModal(); setupPassModeBtn(); setupPassModal(); setupShotModal();
  setupShotModeBtn(); setupLayoutButtons(); setupViewModeButtons(); setupTacticalFilters();
  setupFormationSelects(); setupUndo(); setupFilters(); setupStatsTabs();
  setupPlayerFilter(); setupExport(); setupCancelBtn(); setupKeyboard();
  const hasSave=loadState();
  if (hasSave) { hideSetupModal(); initMainApp(); }
  else { document.getElementById('setup-modal').classList.add('active'); }
});
</script>
</body>
</html>`;

/**
 * MapaPases — React component that embeds the full pass map app
 * using an srcdoc iframe to avoid CSS/JS namespace conflicts.
 */
const MapaPases = () => {
  const iframeRef = useRef(null);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#080d14',
        overflow: 'hidden',
      }}
    >
      <iframe
        ref={iframeRef}
        srcDoc={MAPA_PASES_HTML}
        title="Mapa de Pases"
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          display: 'block',
          flexShrink: 0,
        }}
        sandbox="allow-scripts allow-same-origin allow-downloads"
      />
    </div>
  );
};

export default MapaPases;
