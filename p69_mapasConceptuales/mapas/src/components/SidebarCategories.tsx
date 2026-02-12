import { useState } from "react";
import { useConceptStore } from "../store/useConceptStore";
import type { ConceptNodeData } from "../types";

export function SidebarCategories() {
  const nodes = useConceptStore((s) => s.nodes);
  const categories = useConceptStore((s) => s.categories);
  const highlightCategory = useConceptStore((s) => s.highlightCategory);
  const filterCategory = useConceptStore((s) => s.filterCategory);
  const setHighlightCategory = useConceptStore((s) => s.setHighlightCategory);
  const setFilterCategory = useConceptStore((s) => s.setFilterCategory);
  const sidebarOpen = useConceptStore((s) => s.sidebarOpen);
  const setSidebarOpen = useConceptStore((s) => s.setSidebarOpen);
  const editMode = useConceptStore((s) => s.editMode);
  const setEditMode = useConceptStore((s) => s.setEditMode);
  const addNode = useConceptStore((s) => s.addNode);
  const collapsedCategories = useConceptStore((s) => s.collapsedCategories);
  const toggleCategoryCollapse = useConceptStore((s) => s.toggleCategoryCollapse);
  const expandAllCategories = useConceptStore((s) => s.expandAllCategories);
  const collapseAllCategories = useConceptStore((s) => s.collapseAllCategories);
  const setSelectedNodeId = useConceptStore((s) => s.setSelectedNodeId);
  const selectedNodeId = useConceptStore((s) => s.selectedNodeId);
  const searchTerm = useConceptStore((s) => s.searchTerm);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSummary, setNewSummary] = useState("");
  const [newCategory, setNewCategory] = useState(categories[0]?.id || "");

  const catCounts = categories.map((cat) => ({
    ...cat,
    count: nodes.filter((n) => (n.data as ConceptNodeData).categoryId === cat.id).length,
    nodes: nodes.filter((n) => (n.data as ConceptNodeData).categoryId === cat.id),
  }));

  const handleAddNode = () => {
    if (!newTitle.trim()) return;
    addNode({ title: newTitle.trim(), summary: newSummary.trim() || "Sin descripción", categoryId: newCategory });
    setNewTitle(""); setNewSummary(""); setNewCategory(categories[0]?.id || ""); setShowAddForm(false);
  };

  const filteredNodes = (catNodes: typeof nodes) => {
    if (!searchTerm) return catNodes;
    const t = searchTerm.toLowerCase();
    return catNodes.filter((n) => {
      const d = n.data as ConceptNodeData;
      return d.title.toLowerCase().includes(t) || d.summary.toLowerCase().includes(t);
    });
  };

  return (
    <>
      {sidebarOpen && <div className="fixed inset-0 bg-slate-900/60 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      <aside className={`fixed top-0 left-0 h-full w-72 bg-slate-950/90 border-r border-slate-800 z-40 transform transition-transform duration-300 lg:relative lg:translate-x-0 lg:z-auto ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} flex flex-col`}>
        <div className="p-3 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-[12px] font-bold text-slate-100 flex items-center gap-2"><span>📂</span> Categorías</h2>
          <div className="flex items-center gap-1">
            <button onClick={expandAllCategories} className="p-1 rounded text-[9px] hover:bg-slate-800 text-slate-400" title="Expandir todo">▼</button>
            <button onClick={collapseAllCategories} className="p-1 rounded text-[9px] hover:bg-slate-800 text-slate-400" title="Colapsar todo">▲</button>
            <button onClick={() => setSidebarOpen(false)} className="p-1 rounded hover:bg-slate-800 lg:hidden">
              <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
          <button
            onClick={() => { setFilterCategory(null); setHighlightCategory(null); }}
            className={`w-full text-left px-3 py-2.5 rounded-lg border text-[12px] font-medium transition-all ${!filterCategory && !highlightCategory ? "bg-indigo-500/15 border-indigo-400/60 text-indigo-200" : "bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-900"}`}
          >
            <div className="flex items-center justify-between">
              <span>🌐 Todos</span>
              <span className="text-[11px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded-full">{nodes.length}</span>
            </div>
          </button>

          {catCounts.map((cat) => {
            const isCollapsed = collapsedCategories.has(cat.id);
            const catNodesList = filteredNodes(cat.nodes);
            return (
              <div key={cat.id} className={`rounded-lg border transition-all overflow-hidden ${filterCategory === cat.id || highlightCategory === cat.id ? "border-2 shadow-md" : "border-slate-800"}`} style={{ borderColor: filterCategory === cat.id || highlightCategory === cat.id ? cat.color : undefined }}>
                <button onClick={() => toggleCategoryCollapse(cat.id)} className="w-full px-3 py-2.5 flex items-center gap-2 hover:bg-slate-900 transition-colors">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                  <span className="text-[12px] font-semibold text-slate-200 flex-1 text-left truncate">{cat.icon} {cat.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full font-medium" style={{ backgroundColor: `${cat.color}15`, color: cat.color }}>{cat.count}</span>
                  <svg className={`w-3 h-3 text-slate-400 transition-transform ${isCollapsed ? "" : "rotate-180"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </button>
                <div className="flex gap-1 px-2 pb-1.5">
                  <button onClick={(e) => { e.stopPropagation(); setFilterCategory(filterCategory === cat.id ? null : cat.id); }} className={`flex-1 text-[10px] px-1.5 py-0.5 rounded font-medium transition-colors ${filterCategory === cat.id ? "bg-slate-800 text-slate-100" : "bg-slate-900 text-slate-400 hover:bg-slate-800"}`}>{filterCategory === cat.id ? "✓ Filtrado" : "Filtrar"}</button>
                  <button onClick={(e) => { e.stopPropagation(); setHighlightCategory(highlightCategory === cat.id ? null : cat.id); if (filterCategory) setFilterCategory(null); }} className={`flex-1 text-[10px] px-1.5 py-0.5 rounded font-medium transition-colors ${highlightCategory === cat.id ? "text-white" : "bg-slate-900 text-slate-400 hover:bg-slate-800"}`} style={{ backgroundColor: highlightCategory === cat.id ? cat.color : undefined }}>{highlightCategory === cat.id ? "✓ Resaltado" : "Resaltar"}</button>
                </div>
                {!isCollapsed && (
                  <div className="border-t border-slate-800 bg-slate-900/50 max-h-48 overflow-y-auto">
                    {catNodesList.length === 0 && searchTerm && <p className="text-[10px] text-slate-500 p-2 text-center">Sin resultados</p>}
                    {catNodesList.map((node) => {
                      const nd = node.data as ConceptNodeData;
                      const isActive = selectedNodeId === node.id;
                      return (
                        <button key={node.id} onClick={(e) => { e.stopPropagation(); setSelectedNodeId(isActive ? null : node.id); }} className={`w-full text-left px-3 py-2 text-[11px] transition-colors flex items-center gap-1.5 ${isActive ? "bg-indigo-500/15 text-indigo-200 font-medium" : "text-slate-300 hover:bg-slate-900"}`}>
                          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                          <span className="truncate">{nd.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {editMode && (
          <div className="p-3 border-t border-orange-500/40 bg-orange-950/40">
            {showAddForm ? (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-orange-200">➕ Nuevo concepto</h4>
                <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Título" className="w-full text-xs px-2 py-1.5 border border-orange-500/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 bg-slate-900 text-slate-100 placeholder-slate-500" autoFocus />
                <input value={newSummary} onChange={(e) => setNewSummary(e.target.value)} placeholder="Resumen (1 línea)" className="w-full text-xs px-2 py-1.5 border border-orange-500/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 bg-slate-900 text-slate-100 placeholder-slate-500" />
                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="w-full text-xs px-2 py-1.5 border border-orange-500/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 bg-slate-900 text-slate-100">{categories.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}</select>
                <div className="flex gap-1.5">
                  <button onClick={handleAddNode} disabled={!newTitle.trim()} className="flex-1 px-2 py-1.5 text-xs bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium disabled:opacity-40">✓ Agregar</button>
                  <button onClick={() => setShowAddForm(false)} className="px-2 py-1.5 text-xs bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700">Cancelar</button>
                </div>
              </div>
            ) : (
              <button onClick={() => setShowAddForm(true)} className="w-full px-3 py-2.5 text-sm bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-colors font-bold flex items-center justify-center gap-2 shadow-md">➕ Agregar Concepto</button>
            )}
          </div>
        )}

        <div className="p-2 border-t border-slate-800 bg-slate-950/80">
          <p className="text-[9px] text-slate-400 mb-1.5 text-center">{nodes.length} nodos · {categories.length} categorías</p>
          <button
            onClick={() => setEditMode(!editMode)}
            className={`w-full px-3 py-2 text-sm rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${editMode ? "bg-orange-500 text-white hover:bg-orange-600 shadow-md" : "bg-slate-950 text-orange-300 hover:bg-slate-900 border-2 border-orange-500/50"}`}
          >
            {editMode ? <><span>👁️</span> Volver a Vista</> : <><span>✏️</span> Activar Edición</>}
          </button>
        </div>
      </aside>
    </>
  );
}
