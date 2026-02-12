import { useState, useRef } from "react";
import { useConceptStore } from "../store/useConceptStore";
import type { LayoutType } from "../types";

export function TopBar() {
  const editMode = useConceptStore((s) => s.editMode);
  const setEditMode = useConceptStore((s) => s.setEditMode);
  const searchTerm = useConceptStore((s) => s.searchTerm);
  const setSearchTerm = useConceptStore((s) => s.setSearchTerm);
  const layoutType = useConceptStore((s) => s.layoutType);
  const setLayoutType = useConceptStore((s) => s.setLayoutType);
  const applyLayout = useConceptStore((s) => s.applyLayout);
  const exportData = useConceptStore((s) => s.exportData);
  const importData = useConceptStore((s) => s.importData);
  const resetToInitial = useConceptStore((s) => s.resetToInitial);
  const sidebarOpen = useConceptStore((s) => s.sidebarOpen);
  const setSidebarOpen = useConceptStore((s) => s.setSidebarOpen);
  const viewMode = useConceptStore((s) => s.viewMode);
  const setViewMode = useConceptStore((s) => s.setViewMode);
  const expandAllCategories = useConceptStore((s) => s.expandAllCategories);
  const collapseAllCategories = useConceptStore((s) => s.collapseAllCategories);
  const focusedNodeId = useConceptStore((s) => s.focusedNodeId);
  const setFocusedNodeId = useConceptStore((s) => s.setFocusedNodeId);

  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mapa-conceptual.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        importData(data);
        setShowImport(false);
      } catch { alert("Error al leer el archivo JSON"); }
    };
    reader.readAsText(file);
  };

  const handleImportText = () => {
    try {
      const data = JSON.parse(importText);
      importData(data);
      setShowImport(false);
      setImportText("");
    } catch { alert("JSON inválido"); }
  };

  return (
    <>
      <header className={`border-b shadow-sm z-50 relative ${editMode ? "bg-orange-950/40 border-orange-500/60" : "bg-slate-950/80 border-slate-800"}`}>
        <div className="flex items-center gap-3 px-3 py-2.5 flex-wrap">
          {/* Mobile sidebar toggle */}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg hover:bg-slate-800 text-slate-300 lg:hidden">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>

          <div className="flex items-center gap-2.5 mr-2">
            <span className="text-lg">🧬</span>
            <h1 className="text-[15px] font-bold text-slate-100 hidden sm:block">Mapa Conceptual</h1>
          </div>

          {/* EDIT MODE TOGGLE */}
          <button
            onClick={() => setEditMode(!editMode)}
            className={`px-4 py-2 rounded-xl font-bold text-[13px] transition-all duration-300 border-2 flex items-center gap-2 ${
              editMode
                ? "bg-orange-500 text-white border-orange-600 shadow-lg shadow-orange-200 hover:bg-orange-600 scale-105"
                : "bg-slate-900 text-slate-200 border-slate-700 hover:bg-slate-800 hover:border-indigo-400 hover:text-indigo-200"
            }`}
          >
            {editMode ? (
              <><span>✏️</span><span>EDITANDO</span><span className="text-[10px] opacity-80 font-normal ml-1">(clic para salir)</span></>
            ) : (
              <><span>👁️</span><span>Vista</span><span className="text-[10px] opacity-60 font-normal ml-1">(clic para editar)</span></>
            )}
          </button>

          {/* Search */}
          <div className="relative flex-1 max-w-sm min-w-[140px]">
            <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Buscar conceptos…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-8 py-2 text-[13px] border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-900 text-slate-100 placeholder-slate-400"
            />
            {searchTerm && <button onClick={() => setSearchTerm("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">✕</button>}
          </div>

          {/* View Mode */}
          <div className="flex rounded-lg border border-slate-700 overflow-hidden">
            <button onClick={() => { setViewMode("categories"); collapseAllCategories(); }} className={`px-3 py-2 text-[12px] font-medium transition-colors ${viewMode === "categories" ? "bg-indigo-600 text-white" : "bg-slate-900 text-slate-300 hover:bg-slate-800"}`}>📂 Categorías</button>
            <button onClick={() => { setViewMode("graph"); expandAllCategories(); }} className={`px-3 py-2 text-[12px] font-medium transition-colors border-l border-slate-700 ${viewMode === "graph" ? "bg-indigo-600 text-white" : "bg-slate-900 text-slate-300 hover:bg-slate-800"}`}>🗺️ Ver todo</button>
          </div>

          {/* Layout */}
          <select
            value={layoutType}
            onChange={(e) => setLayoutType(e.target.value as LayoutType)}
            className="px-2.5 py-2 text-[12px] border border-slate-700 rounded-lg bg-slate-900 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="sections">📦 Secciones</option>
            <option value="hierarchical">↕️ Jerárquico</option>
            <option value="radial">🎯 Radial</option>
            <option value="force">⚡ Fuerza</option>
          </select>

          <button onClick={() => applyLayout()} className="px-2.5 py-2 text-[12px] bg-slate-900 text-slate-300 rounded-lg hover:bg-slate-800 border border-slate-700" title="Restablecer Layout">🔄</button>

          {focusedNodeId && (
            <button onClick={() => setFocusedNodeId(null)} className="px-2.5 py-2 text-[12px] bg-purple-950/40 text-purple-200 rounded-lg hover:bg-purple-900/40 border border-purple-500/50 font-medium">🎯 Enfoque ✕</button>
          )}

          <div className="flex items-center gap-1.5">
            <button onClick={handleExport} className="px-2.5 py-2 text-[12px] bg-emerald-500/10 text-emerald-200 rounded-lg hover:bg-emerald-500/20 border border-emerald-500/40" title="Exportar JSON">📤</button>
            <button onClick={() => setShowImport(true)} className="px-2.5 py-2 text-[12px] bg-blue-500/10 text-blue-200 rounded-lg hover:bg-blue-500/20 border border-blue-500/40" title="Importar JSON">📥</button>
            <button onClick={() => { if (confirm("¿Restablecer al dataset inicial?")) resetToInitial(); }} className="px-2.5 py-2 text-[12px] bg-red-500/10 text-red-200 rounded-lg hover:bg-red-500/20 border border-red-500/40" title="Restablecer">🗑️</button>
          </div>
        </div>

        {editMode && (
          <div className="bg-orange-950/40 border-t border-orange-500/50 px-4 py-2 flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
              <span className="text-xs text-orange-200 font-bold">MODO EDICIÓN ACTIVO</span>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-orange-200 flex-wrap">
              <span>🖱️ Arrastra nodos</span>
              <span className="text-orange-300/70">|</span>
              <span>🔗 Conecta <span className="text-green-400 font-bold">●</span> → <span className="text-blue-400 font-bold">●</span></span>
              <span className="text-orange-300/70">|</span>
              <span>📝 Clic nodo → Editar en panel</span>
              <span className="text-orange-300/70">|</span>
              <span>⌫ Delete = borrar</span>
            </div>
            <button onClick={() => setEditMode(false)} className="ml-auto px-3 py-1 text-xs bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium">✓ Terminar edición</button>
          </div>
        )}
      </header>

      {showImport && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowImport(false)}>
          <div className="bg-slate-950 rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-800 text-slate-100" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-100">📥 Importar Mapa</h3>
              <button onClick={() => setShowImport(false)} className="p-1 rounded hover:bg-slate-800 text-slate-400">✕</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Desde archivo JSON:</label>
                <input ref={fileRef} type="file" accept=".json" onChange={handleImportFile} className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-slate-800 file:text-slate-100 hover:file:bg-slate-700" />
              </div>
              <div className="flex items-center gap-3"><div className="flex-1 h-px bg-slate-800" /><span className="text-xs text-slate-500">o</span><div className="flex-1 h-px bg-slate-800" /></div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Pegar JSON:</label>
                <textarea value={importText} onChange={(e) => setImportText(e.target.value)} placeholder='{"categories":[...],"nodes":[...],"edges":[...]}' className="w-full h-32 text-xs border border-slate-700 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono bg-slate-900 text-slate-100 placeholder-slate-500" />
                <button onClick={handleImportText} disabled={!importText.trim()} className="mt-2 px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed">Importar JSON</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
