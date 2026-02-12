import { useConceptStore } from "../store/useConceptStore";
import type { ConceptNodeData } from "../types";

export function CategoryCards() {
  const nodes = useConceptStore((s) => s.nodes);
  const categories = useConceptStore((s) => s.categories);
  const toggleCategoryCollapse = useConceptStore((s) => s.toggleCategoryCollapse);
  const expandAllCategories = useConceptStore((s) => s.expandAllCategories);

  const catCounts = categories.map((cat) => ({
    ...cat,
    count: nodes.filter((n) => (n.data as ConceptNodeData).categoryId === cat.id).length,
  }));

  return (
    <div className="flex-1 h-full bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col items-center justify-center p-8 overflow-y-auto">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">🧬 Mapa Conceptual — Biología Celular</h2>
          <p className="text-sm text-gray-500 max-w-lg mx-auto">Haz clic en una categoría para explorar sus conceptos en el grafo.</p>
          <button onClick={expandAllCategories} className="mt-4 px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 text-sm font-medium shadow-md hover:shadow-lg">🗺️ Ver mapa completo</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {catCounts.map((cat) => (
            <button key={cat.id} onClick={() => toggleCategoryCollapse(cat.id)} className="group bg-white rounded-xl border-2 border-gray-200 hover:border-current p-5 text-left transition-all duration-300 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]" style={{ color: cat.color } as React.CSSProperties}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ backgroundColor: `${cat.color}15` }}>{cat.icon}</div>
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: cat.color }}>{cat.count}</div>
              </div>
              <h3 className="text-sm font-bold text-gray-800 group-hover:text-current transition-colors">{cat.name}</h3>
              <p className="text-[10px] text-gray-400 mt-1">Clic para explorar →</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
