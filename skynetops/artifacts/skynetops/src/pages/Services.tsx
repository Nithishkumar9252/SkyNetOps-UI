import { useListServices } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Server, RefreshCw, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    healthy: "text-[#10b981] bg-[#10b981]/10 border-[#10b981]/20",
    degraded: "text-[#f59e0b] bg-[#f59e0b]/10 border-[#f59e0b]/20",
    critical: "text-[#ef4444] bg-[#ef4444]/10 border-[#ef4444]/20",
    unknown: "text-muted-foreground bg-white/5 border-white/10",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-mono border ${map[status] ?? map.unknown}`}>
      <span className={`status-dot ${status} w-1.5 h-1.5`} />
      {status.toUpperCase()}
    </span>
  );
}

function Bar({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-white/5 rounded-full h-1.5 overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, value)}%`, background: color }} />
      </div>
      <span className="text-xs font-mono w-10 text-right">{value.toFixed(1)}%</span>
    </div>
  );
}

export default function Services() {
  const { data: services, isLoading } = useListServices();
  const [filter, setFilter] = useState("all");

  const filtered = (services ?? []).filter((s) => filter === "all" || s.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight neon-glow">SERVICES</h1>
          <p className="text-xs text-muted-foreground font-mono mt-1">{services?.length ?? 0} microservices monitored</p>
        </div>
        <div className="flex gap-1 bg-black/30 rounded p-1">
          {["all", "healthy", "degraded", "critical"].map((s) => (
            <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1 text-xs font-mono rounded transition-all capitalize ${filter === s ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{s}</button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="glass-panel h-20 rounded-lg animate-pulse" />)}</div>
      ) : (
        <div className="glass-panel rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                {["Service", "Status", "CPU", "Memory", "Availability", "Error Rate", "Restarts", "Version", "Replicas"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-mono text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((svc, i) => (
                <motion.tr
                  key={svc.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b border-white/5 hover:bg-white/3 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Server className="w-3.5 h-3.5 text-primary" />
                      <span className="font-mono font-medium">{svc.name}</span>
                      <span className="text-xs text-muted-foreground">{svc.type}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={svc.status} /></td>
                  <td className="px-4 py-3 w-32"><Bar value={svc.cpu} color={svc.cpu > 85 ? "#ef4444" : svc.cpu > 70 ? "#f59e0b" : "hsl(190 90% 55%)"} /></td>
                  <td className="px-4 py-3 w-32"><Bar value={svc.memory} color={svc.memory > 85 ? "#ef4444" : svc.memory > 70 ? "#f59e0b" : "hsl(320 80% 60%)"} /></td>
                  <td className="px-4 py-3">
                    <span className={`font-mono text-xs ${svc.availability > 99 ? "text-[#10b981]" : svc.availability > 97 ? "text-[#f59e0b]" : "text-[#ef4444]"}`}>
                      {svc.availability.toFixed(3)}%
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-mono text-xs ${svc.errorRate > 5 ? "text-[#ef4444]" : svc.errorRate > 1 ? "text-[#f59e0b]" : "text-[#10b981]"}`}>
                      {svc.errorRate.toFixed(2)}%
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-mono text-xs flex items-center gap-1 ${svc.restartCount > 5 ? "text-[#ef4444]" : svc.restartCount > 0 ? "text-[#f59e0b]" : "text-muted-foreground"}`}>
                      {svc.restartCount > 0 && <RefreshCw className="w-3 h-3" />}
                      {svc.restartCount}
                    </span>
                  </td>
                  <td className="px-4 py-3"><span className="font-mono text-xs text-muted-foreground">{svc.version}</span></td>
                  <td className="px-4 py-3">
                    <span className={`font-mono text-xs ${svc.replicas < svc.desiredReplicas ? "text-[#ef4444]" : "text-[#10b981]"}`}>
                      {svc.replicas}/{svc.desiredReplicas}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground text-sm font-mono">No services match the filter</div>
          )}
        </div>
      )}
    </div>
  );
}
