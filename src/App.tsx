import { useState } from "react";
import { HotkeysProvider } from "@tanstack/react-hotkeys";
import { TopBar, type NavMode } from "@/components/TopBar";
import { NavColumns } from "@/components/NavColumns";
import { NavTabs } from "@/components/NavTabs";
import { NavBreadcrumb } from "@/components/NavBreadcrumb";

export function App() {
  const [mode, setMode] = useState<NavMode>("columns");

  return (
    <HotkeysProvider>
      <div className="flex min-h-svh flex-col">
        <TopBar mode={mode} onModeChange={setMode} />
        {mode === "columns" && <NavColumns />}
        {mode === "tabs" && <NavTabs />}
        {mode === "breadcrumb" && <NavBreadcrumb />}
      </div>
    </HotkeysProvider>
  );
}

export default App;
