import { ReactNode } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import CopilotChat from "../CopilotChat";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-background bg-grid text-foreground selection:bg-primary/30">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 relative">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
      <CopilotChat />
    </div>
  );
}
