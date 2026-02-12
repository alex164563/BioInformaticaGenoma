import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  ConnectionLineType,
  type NodeMouseHandler,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useConceptStore } from "../store/useConceptStore";
import { ConceptNodeFlow } from "./ConceptNodeFlow";
import { CategoryCards } from "./CategoryCards";
import CustomBezierEdge from "./CustomBezierEdge";
import type { ConceptFlowNode, ConceptFlowEdge, ConceptNodeData } from "../types";

const edgeTypes = { custom: CustomBezierEdge };

export function ConceptGraph() {
  const allNodes = useConceptStore((s) => s.nodes);
  const allEdges = useConceptStore((s) => s.edges);
  const editMode = useConceptStore((s) => s.editMode);
  const setEditMode = useConceptStore((s) => s.setEditMode);
  const onNodesChange = useConceptStore((s) => s.onNodesChange);
  const onEdgesChange = useConceptStore((s) => s.onEdgesChange);
  const onConnect = useConceptStore((s) => s.onConnect);
  const setSelectedNodeId = useConceptStore((s) => s.setSelectedNodeId);
  const selectedNodeId = useConceptStore((s) => s.selectedNodeId);
  const focusedNodeId = useConceptStore((s) => s.focusedNodeId);
  const setFocusedNodeId = useConceptStore((s) => s.setFocusedNodeId);
  const searchTerm = useConceptStore((s) => s.searchTerm);
  const categories = useConceptStore((s) => s.categories);
  const highlightCategory = useConceptStore((s) => s.highlightCategory);
  const collapsedCategories = useConceptStore((s) => s.collapsedCategories);
  const viewMode = useConceptStore((s) => s.viewMode);

  const { fitView, setCenter } = useReactFlow();
  const initialFit = useRef(false);
  const nodeTypes = useMemo(() => ({ concept: ConceptNodeFlow }), []);

  // Filter visible nodes by collapsed categories
  const visibleNodes = useMemo(() => {
    if (collapsedCategories.size === 0) return allNodes;
    return allNodes.filter((n) => !collapsedCategories.has((n.data as ConceptNodeData).categoryId));
  }, [allNodes, collapsedCategories]);

  const visibleNodeIds = useMemo(() => new Set(visibleNodes.map((n) => n.id)), [visibleNodes]);

  const visibleEdges = useMemo(() => {
    return allEdges.filter((e) => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target));
  }, [allEdges, visibleNodeIds]);

  // Fit on initial load
  useEffect(() => {
    if (visibleNodes.length > 0 && !initialFit.current) {
      initialFit.current = true;
      setTimeout(() => fitView({ padding: 0.12, duration: 700 }), 300);
    }
  }, [visibleNodes.length, fitView]);

  // Center on search
  useEffect(() => {
    if (!searchTerm) return;
    const match = allNodes.find((n) =>
      (n.data as ConceptNodeData).title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (n.data as ConceptNodeData).summary.toLowerCase().includes(searchTerm.toLowerCase())
    );
    if (match) {
      setCenter(match.position.x + 100, match.position.y + 35, { zoom: 1.8, duration: 600 });
      setSelectedNodeId(match.id);
    }
  }, [searchTerm, allNodes, setCenter, setSelectedNodeId]);

  // Center on selected node
  useEffect(() => {
    if (!selectedNodeId) return;
    const node = allNodes.find((n) => n.id === selectedNodeId);
    if (node && visibleNodeIds.has(node.id)) {
      setCenter(node.position.x + 100, node.position.y + 35, { zoom: 1.5, duration: 500 });
    }
  }, [selectedNodeId, allNodes, setCenter, visibleNodeIds]);

  // Style edges with custom type and visual data
  const styledEdges = useMemo((): ConceptFlowEdge[] => {
    return visibleEdges.map((e) => {
      const isConnSel = selectedNodeId && (e.source === selectedNodeId || e.target === selectedNodeId);
      const isConnFocus = focusedNodeId && (e.source === focusedNodeId || e.target === focusedNodeId);
      const isFocusDimmed = focusedNodeId && !isConnFocus;
      const isHlCat = highlightCategory && allNodes.some((n) =>
        (n.id === e.source || n.id === e.target) && (n.data as ConceptNodeData).categoryId === highlightCategory
      );

      const srcNode = allNodes.find((n) => n.id === e.source);
      const tgtNode = allNodes.find((n) => n.id === e.target);
      const srcCat = srcNode ? (srcNode.data as ConceptNodeData).categoryId : "";
      const tgtCat = tgtNode ? (tgtNode.data as ConceptNodeData).categoryId : "";
      const isCross = srcCat !== tgtCat;
      const isHl = !!(isConnSel || isConnFocus || isHlCat);

      // Get label safely
      const labelStr = typeof e.label === "string" ? e.label
        : (e.data && typeof e.data === "object" && "label" in e.data && typeof e.data.label === "string" ? e.data.label : "");

      return {
        ...e,
        type: "custom" as const,
        label: undefined, // label handled by custom edge via data
        data: {
          label: labelStr,
          sourceCategory: srcCat,
          isCrossCategory: isCross,
          highlighted: isHl,
          dimmed: !!isFocusDimmed,
          animated: isHl,
        },
      };
    });
  }, [visibleEdges, selectedNodeId, focusedNodeId, highlightCategory, allNodes]);

  const onNodeClick: NodeMouseHandler<ConceptFlowNode> = useCallback(
    (_ev, node) => setSelectedNodeId(node.id === selectedNodeId ? null : node.id),
    [selectedNodeId, setSelectedNodeId]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
    setFocusedNodeId(null);
  }, [setSelectedNodeId, setFocusedNodeId]);

  const miniMapNodeColor = useCallback(
    (node: ConceptFlowNode) => {
      const catId = (node.data as ConceptNodeData).categoryId;
      return categories.find((c) => c.id === catId)?.color || "#6b7280";
    },
    [categories]
  );

  const allCollapsed = viewMode === "categories" && collapsedCategories.size >= categories.length;

  return (
    <div className="flex-1 h-full relative">
      {allCollapsed ? (
        <CategoryCards />
      ) : (
        <ReactFlow
          nodes={visibleNodes}
          edges={styledEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={editMode ? onConnect : undefined}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          nodesDraggable={editMode}
          nodesConnectable={editMode}
          edgesFocusable={editMode}
          elementsSelectable={true}
          deleteKeyCode={editMode ? "Delete" : null}
          fitView
          fitViewOptions={{ padding: 0.12 }}
          minZoom={0.03}
          maxZoom={4}
          proOptions={{ hideAttribution: true }}
          className={editMode ? "bg-orange-50/30" : "bg-slate-50"}
          defaultEdgeOptions={{ type: "custom" }}
          connectionLineType={ConnectionLineType.Bezier}
          connectionLineStyle={{ stroke: "#6366f1", strokeWidth: 2.5, strokeDasharray: "8 4" }}
        >
          <Background color={editMode ? "#fdba7430" : "#e2e8f020"} gap={32} size={1.5} />
          <Controls position="bottom-right" showInteractive={false} />
          <MiniMap
            nodeColor={miniMapNodeColor}
            maskColor="rgba(0, 0, 0, 0.06)"
            position="bottom-left"
            pannable
            zoomable
            style={{ width: 170, height: 110, borderRadius: 12 }}
          />
        </ReactFlow>
      )}

      {/* Floating edit button */}
      {!allCollapsed && !editMode && (
        <button
          onClick={() => setEditMode(true)}
          className="absolute bottom-6 right-20 px-5 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-2xl font-bold text-sm shadow-xl hover:shadow-2xl hover:scale-105 transition-all active:scale-95 flex items-center gap-2 z-20"
        >
          ✏️ Activar Edición
        </button>
      )}

      {/* Status indicators */}
      {!allCollapsed && (
        <div className="absolute top-3 right-3 flex flex-col gap-2 items-end z-20">
          <div className={`px-4 py-2 rounded-xl text-sm font-bold shadow-lg flex items-center gap-2 transition-all ${editMode ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white border-2 border-orange-300 scale-105" : "bg-white/90 backdrop-blur text-gray-500 border border-gray-200"}`}>
            {editMode ? <><span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />✏️ MODO EDICIÓN</> : <>👁️ Modo Vista</>}
          </div>

          {editMode && (
            <div className="bg-white/95 backdrop-blur-sm rounded-xl border-2 border-orange-300 shadow-lg px-3 py-2.5 text-[10px] text-orange-800 max-w-[220px]">
              <p className="font-bold mb-1.5 text-xs">Puedes:</p>
              <ul className="space-y-1">
                <li>🖱️ Arrastrar nodos</li>
                <li>🔗 Conectar <span className="text-green-600 font-bold">●</span> → <span className="text-blue-600 font-bold">●</span></li>
                <li>📝 Clic nodo → editar panel</li>
                <li>⌫ Delete = borrar selección</li>
              </ul>
              <button onClick={() => setEditMode(false)} className="w-full mt-2 px-2 py-1.5 text-[11px] bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-bold">✓ Terminar edición</button>
            </div>
          )}

          {focusedNodeId && (
            <div className="px-3 py-1.5 rounded-xl text-[11px] font-medium shadow-md bg-purple-100 text-purple-700 border border-purple-300">🎯 Enfoque activo — clic vacío para salir</div>
          )}
        </div>
      )}

      {/* Legend */}
      {!allCollapsed && (
        <div className="absolute top-3 left-3 bg-white/85 backdrop-blur-sm rounded-xl border border-gray-200/60 shadow-sm p-2.5 max-w-[170px] hidden xl:block z-10">
          <h4 className="text-[8px] font-bold text-gray-400 uppercase mb-1.5 tracking-wider">Categorías</h4>
          {categories.map((cat) => (
            <div key={cat.id} className={`flex items-center gap-1.5 transition-opacity ${!collapsedCategories.has(cat.id) ? "" : "opacity-25"}`}>
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
              <span className="text-[8px] text-gray-600 truncate">{cat.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
