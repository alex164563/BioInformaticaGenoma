import { useEffect } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import { useConceptStore } from "./store/useConceptStore";
import { TopBar } from "./components/TopBar";
import { SidebarCategories } from "./components/SidebarCategories";
import { ConceptGraph } from "./components/ConceptGraph";
import { NodeDetailsPanel } from "./components/NodeDetailsPanel";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { initialData } from "./data/initialData";

function AppInner() {
  const loadFromStorage = useConceptStore((s) => s.loadFromStorage);
  const importData = useConceptStore((s) => s.importData);
  const selectedNodeId = useConceptStore((s) => s.selectedNodeId);

  useEffect(() => {
    try {
      const loaded = loadFromStorage();
      if (!loaded) {
        importData(initialData);
      }
    } catch {
      // If loading fails, import fresh data
      importData(initialData);
    }
  }, [loadFromStorage, importData]);

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-gray-50">
      <TopBar />
      <div className="flex flex-1 overflow-hidden relative">
        <SidebarCategories />
        <ConceptGraph />
        {selectedNodeId && <NodeDetailsPanel />}
      </div>
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <ReactFlowProvider>
        <AppInner />
      </ReactFlowProvider>
    </ErrorBoundary>
  );
}
