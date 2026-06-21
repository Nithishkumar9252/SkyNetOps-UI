import { useListLogs, useGetLogAnalysis, getListLogsQueryKey } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Search, FileText, Brain, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

const SEV_CONFIG: Record<string, string> = {
  error: "text-[#ef4444]",
  warning: "text-[#f59e0b]",
  info: "text-[#3b82f6]",
  debug: "text-muted-foreground",
};

const TYPE_CONFIG: Record<string, string> = {
  error: "bg-[#ef4444]/10 text-[#ef4444] border-[#ef4444]/20",
  warning: "bg-[#f59e0b]/10 text-[#f59e0b] border-[#f59e0b]/20",
  audit: "bg-[#3b82f6]/10 text-[#3b82f6] border-[#3b82f6]/20",
  k8s_event: "bg-[#a78bfa]/10 text-[#a78bfa] border-[#a78bfa]/20",
};

function LogAnalysisPanel({ logId }: { logId: number }) {
  const { data, isLoading } = useGetLogAnalysis(logId, { query: { enabled: !!logId } });
  if (isLoading) return <div className="p-3 animate-pulse bg-white/3 rounded h-20" />;
  if (!data) return null;
  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-2 p-3 bg-black/30 rounded border border-primary/10 text-xs font-mono space-y-2">
      <div className="flex items-center gap-2"><Brain className="w-3 h-3 text-primary" /><span className="text-primary font-semibold">AI Analysis</span><span className="text-muted-foreground">· Confidence: {data.confidence.toFixed(1)}%</span></div>
      <p className="text-muted-foreground leading-relaxed"><span className="text-[#f59e0b]">ROOT CAUSE: </span>{data.probableRootCause}</p>
      <p className="text-muted-foreground leading-relaxed"><span className="text-[#10b981]">SUGGESTED FIX: </span>{data.suggestedFix}</p>
      <div><span className="text-muted-foreground/70">RELATED: </span>{data.relatedLogs.map((l, i) => <div key={i} className="text-muted-foreground/60 mt-0.5">{l}</div>)}</div>
    </motion.div>
  );
}

export default function Logs() {
  const [query, setQuery] = useState("");
  const [service, setService] = useState("");
  const [severity, setSeverity] = useState("");
  const [type, setType] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [showAnalysis, setShowAnalysis] = useState<number | null>(null);

  const params: any = { limit: 100 };
  if (query) params.query = query;
  if (service) params.service = service;
  if (severity) params.severity = severity;
  if (type) params.type = type;

  const { data: logs, isLoading } = useListLogs(params);

  const SERVICES = ["", "cart", "catalogue", "user", "shipping", "payment", "ratings", "dispatch", "redis", "mongodb", "rabbitmq"];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight neon-glow">LOG ANALYTICS</h1>
        <p className="text-xs text-muted-foreground font-mono mt-1">Search and analyze logs with AI-powered insights</p>
      </div>

      <div className="glass-panel rounded-lg p-3 space-y-3">
        <div className="flex items-center gap-2 bg-black/40 rounded border border-white/10 px-3 py-2">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search logs... (e.g. OOMKilled, connection timeout)"
            className="flex-1 bg-transparent text-sm font-mono outline-none placeholder:text-muted-foreground/50"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <select value={service} onChange={(e) => setService(e.target.value)} className="text-xs font-mono bg-black/40 border border-white/10 rounded px-2 py-1.5 text-muted-foreground">
            {SERVICES.map((s) => <option key={s} value={s}>{s || "All Services"}</option>)}
          </select>
          <select value={severity} onChange={(e) => setSeverity(e.target.value)} className="text-xs font-mono bg-black/40 border border-white/10 rounded px-2 py-1.5 text-muted-foreground">
            {["", "error", "warning", "info", "debug"].map((s) => <option key={s} value={s}>{s || "All Severity"}</option>)}
          </select>
          <select value={type} onChange={(e) => setType(e.target.value)} className="text-xs font-mono bg-black/40 border border-white/10 rounded px-2 py-1.5 text-muted-foreground">
            {["", "error", "warning", "audit", "k8s_event"].map((t) => <option key={t} value={t}>{t || "All Types"}</option>)}
          </select>
          <span className="ml-auto text-xs font-mono text-muted-foreground self-center">{(logs ?? []).length} results</span>
        </div>
      </div>

      <div className="glass-panel rounded-lg overflow-hidden">
        <div className="px-4 py-2 border-b border-white/5 grid grid-cols-12 text-xs font-mono text-muted-foreground uppercase">
          <span className="col-span-2">Timestamp</span>
          <span className="col-span-1">Severity</span>
          <span className="col-span-1">Type</span>
          <span className="col-span-1">Service</span>
          <span className="col-span-6">Message</span>
          <span className="col-span-1">AI</span>
        </div>
        {isLoading ? (
          <div className="p-4 space-y-1">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-8 bg-white/3 rounded animate-pulse" />)}</div>
        ) : (
          <div>
            {(logs ?? []).map((log, i) => (
              <div key={log.id}>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.02 }}
                  className="px-4 py-2 border-b border-white/3 hover:bg-white/3 cursor-pointer grid grid-cols-12 items-center text-xs font-mono group"
                  onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
                >
                  <span className="col-span-2 text-muted-foreground/70">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  <span className={`col-span-1 font-bold uppercase ${SEV_CONFIG[log.severity] ?? "text-muted-foreground"}`}>{log.severity.slice(0, 4)}</span>
                  <span className="col-span-1">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] border ${TYPE_CONFIG[log.type] ?? "text-muted-foreground"}`}>{log.type === "k8s_event" ? "K8S" : log.type.toUpperCase()}</span>
                  </span>
                  <span className="col-span-1 text-primary/80">{log.service}</span>
                  <span className="col-span-6 text-muted-foreground truncate">{log.message}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); setShowAnalysis(showAnalysis === log.id ? null : log.id); }}
                    className={`col-span-1 flex items-center gap-1 hover:text-primary transition-colors ${showAnalysis === log.id ? "text-primary" : "text-muted-foreground"}`}
                  >
                    <Brain className="w-3 h-3" />
                  </button>
                </motion.div>
                {expandedId === log.id && (
                  <div className="px-4 py-2 bg-black/20 border-b border-white/5 text-xs font-mono text-muted-foreground space-y-1">
                    <div><span className="text-primary/70">NAMESPACE: </span>{log.namespace}</div>
                    {log.podName && <div><span className="text-primary/70">POD: </span>{log.podName}</div>}
                    {log.traceId && <div><span className="text-primary/70">TRACE: </span>{log.traceId}</div>}
                    <div><span className="text-primary/70">FULL: </span>{log.message}</div>
                    {showAnalysis === log.id && <LogAnalysisPanel logId={log.id} />}
                  </div>
                )}
              </div>
            ))}
            {(logs ?? []).length === 0 && (
              <div className="text-center py-12 text-muted-foreground text-sm font-mono">No logs found</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
