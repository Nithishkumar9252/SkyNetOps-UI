import { useHealthCheck } from "@workspace/api-client-react";
import { Bell, Search, User, Terminal } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function Header() {
  const { data: health } = useHealthCheck();

  const isHealthy = health?.status === "ok";

  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur flex items-center justify-between px-6 z-10 sticky top-0">
      <div className="flex items-center gap-4 w-1/3">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search resources, logs, or metrics (Press '/')" 
            className="w-full bg-black/20 border-white/10 pl-9 focus-visible:ring-primary/50 text-sm font-mono h-9"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
          <div className={`status-dot ${isHealthy ? 'healthy' : 'critical'}`} />
          <span className="text-xs font-mono text-muted-foreground">
            GLOBAL STATUS: {isHealthy ? 'NOMINAL' : 'DEGRADED'}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full border border-card" />
          </button>
          
          <button className="p-2 text-muted-foreground hover:text-foreground transition-colors">
            <Terminal className="w-4 h-4" />
          </button>

          <div className="h-8 w-8 rounded bg-primary/20 border border-primary/30 flex items-center justify-center">
            <User className="w-4 h-4 text-primary" />
          </div>
        </div>
      </div>
    </header>
  );
}
