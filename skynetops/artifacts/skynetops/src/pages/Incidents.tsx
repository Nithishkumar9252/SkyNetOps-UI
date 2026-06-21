import { useListIncidents, useGetIncidentSummary, useUpdateIncident, getListIncidentsQueryKey } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { AlertTriangle, Clock, User, Zap, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

const SEVERITY_CONFIG = {
  P1: { color: "text-[#ef4444]", bg: "bg-[#ef4444]/10", border: "border-[#ef4444]/30", label: "P1 CRITICAL" },
  P2: { color: "text-[#f97316]", bg: "bg-[#f97316]/10", border: "border-[#f97316]/30", label: "P2 MAJOR" },
  P3: { color: "text-[#eab308]", bg: "bg-[#eab308]/10", border: "border-[#eab308]/30", label: "P3 MINOR" },
  P4: { color: "text-[#3b82f6]", bg: "bg-[#3b82f6]/10", border: "border-[#3b82f6]/30", label: "P4 INFO" },
};

const STATUS_CONFIG: Record<string, string> = {
  open: "text-[#ef4444] bg-[#ef4444]/10",
  investigating: "text-[#f59e0b] bg-[#f59e0b]/10",
  resolved: "text-[#10b981] bg-[#10b981]/10",
  closed: "text-muted-foreground bg-white/5",
};

export default function Incidents() {
  const [severityFilter, setSeverityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const qc = useQueryClient();
  const updateMutation = useUpdateIncident();

  const params: any = {};
  if (severityFilter) params.severity = severityFilter;
  if (statusFilter) params.status = statusFilter;

  const { data: incidents, isLoading } = useListIncidents(params, { query: { refetchInterval: 30000 } });
  const { data: summary } = useGetIncidentSummary();

  const handleStatusChange = (id: number, status: string) => {
    updateMutation.mutate({ id, data: { status } as any }, {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListIncidentsQueryKey() })
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight neon-glow">INCIDENT MANAGEMENT</h1>
          <p className="text-xs text-muted-foreground font-mono mt-1">Active incidents · AI-powered root cause analysis</p>
        </div>
      </div>

      {summary && (
        <div className="grid grid-cols-4 gap-3">
          {(["P1", "P2", "P3", "P4"] as const).map((s) => {
            const cfg = SEVERITY_CONFIG[s];
            return (
              <div key={s} className={`glass-panel rounded-lg p-3 border ${cfg.border}`}>
                <div className={`text-xs font-mono mb-1 ${cfg.color}`}>{cfg.label}</div>
                <div className={`text-2xl font-bold font-mono ${cfg.color}`}>{summary.bySeverity[s]}</div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex gap-2">
        <div className="flex gap-1 bg-black/30 rounded p-1">
          {["", "P1", "P2", "P3", "P4"].map((s) => (
            <button key={s} onClick={() => setSeverityFilter(s)} className={`px-3 py-1 text-xs font-mono rounded transition-all ${severityFilter === s ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{s || "All"}</button>
          ))}
        </div>
        <div className="flex gap-1 bg-black/30 rounded p-1">
          {["", "open", "investigating", "resolved", "closed"].map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1 text-xs font-mono rounded capitalize transition-all ${statusFilter === s ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{s || "All Status"}</button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="glass-panel h-32 rounded-lg animate-pulse" />)}</div>
      ) : (
        <div className="space-y-3">
          {(incidents ?? []).map((inc, i) => {
            const cfg = SEVERITY_CONFIG[inc.severity as keyof typeof SEVERITY_CONFIG] ?? SEVERITY_CONFIG.P4;
            return (
              <motion.div
                key={inc.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`glass-panel rounded-lg p-4 border-l-2 ${cfg.border}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className={`px-2 py-1 rounded text-xs font-mono font-bold border ${cfg.bg} ${cfg.border} ${cfg.color} shrink-0`}>{cfg.label}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs text-muted-foreground">{inc.incidentId}</span>
                        <span className={`px-1.5 py-0.5 rounded text-xs font-mono ${STATUS_CONFIG[inc.status] ?? STATUS_CONFIG.closed}`}>{inc.status}</span>
                        <span className="text-xs text-muted-foreground font-mono">/ {inc.service}</span>
                      </div>
                      <p className="text-sm text-foreground mb-2 leading-relaxed">{inc.rootCause}</p>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground font-mono">
                        <span><span className="text-primary/70">IMPACT:</span> {inc.blastRadius}</span>
                        <span><span className="text-primary/70">CONFIDENCE:</span> {inc.confidenceScore.toFixed(1)}%</span>
                        <span><span className="text-primary/70">ASSIGNEE:</span> {inc.assignee ?? "Unassigned"}</span>
                        <span><span className="text-primary/70">ETA:</span> {inc.recoveryEta ? new Date(inc.recoveryEta).toLocaleTimeString() : "Unknown"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4 shrink-0">
                    <select
                      value={inc.status}
                      onChange={(e) => handleStatusChange(inc.id, e.target.value)}
                      className="text-xs font-mono bg-black/40 border border-white/10 rounded px-2 py-1 text-muted-foreground"
                    >
                      {["open", "investigating", "resolved", "closed"].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <Link href={`/incidents/${inc.id}`}>
                      <button className="flex items-center gap-1 text-xs font-mono text-primary hover:text-primary/80 transition-colors px-2 py-1 rounded border border-primary/20 hover:bg-primary/10">
                        RCA <ChevronRight className="w-3 h-3" />
                      </button>
                    </Link>
                  </div>
                </div>
              </motion.div>
            );
          })}
          {(incidents ?? []).length === 0 && (
            <div className="text-center py-16 text-muted-foreground text-sm font-mono glass-panel rounded-lg">No incidents found</div>
          )}
        </div>
      )}
    </div>
  );
}
