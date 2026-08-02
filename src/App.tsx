import { HotkeysProvider } from "@tanstack/react-hotkeys";
import { NavColumns } from "@/components/NavColumns";

export function App() {
  return (
    <HotkeysProvider>
      <div className="flex min-h-svh flex-col">
        <NavColumns />
      </div>
    </HotkeysProvider>
  );
}

export default App;
