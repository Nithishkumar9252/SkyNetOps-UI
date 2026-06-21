import { useListAlerts, useAcknowledgeAlert, getListAlertsQueryKey } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, AlertTriangle, Info, CheckCircle, Zap } from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

const SEV_CONFIG = {
  critical: { color: "text-[#ef4444]", bg: "border-l-[#ef4444]", icon: AlertTriangle, iconColor: "text-[#ef4444]" },
  warning: { color: "text-[#f59e0b]", bg: "border-l-[#f59e0b]", icon: Zap, iconColor: "text-[#f59e0b]" },
  info: { color: "text-[#3b82f6]", bg: "border-l-[#3b82f6]", icon: Info, iconColor: "text-[#3b82f6]" },
};

export default function Alerts() {
  const [sevFilter, setSevFilter] = useState("");
  const [ackFilter, setAckFilter] = useState<boolean | undefined>(undefined);
  const qc = useQueryClient();
  const ackMutation = useAcknowledgeAlert();

  const params: any = {};
  if (sevFilter) params.severity = sevFilter;
  if (ackFilter !== undefined) params.acknowledged = ackFilter;

  const { data: alerts, isLoading } = useListAlerts(params, { query: { refetchInterval: 15000 } });

  const handleAck = (id: number) => {
    ackMutation.mutate({ id }, {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListAlertsQueryKey() })
    });
  };

  const unacked = (alerts ?? []).filter((a) => !a.acknowledged).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight neon-glow">ALERT CENTER</h1>
          <p className="text-xs text-muted-foreground font-mono mt-1">{unacked} unacknowledged · Refreshes every 15s</p>
        </div>
        <div className="flex items-center gap-1 text-xs font-mono">
          <span className="text-muted-foreground">LIVE</span>
          <span className="status-dot healthy w-1.5 h-1.5" />
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <div className="flex gap-1 bg-black/30 rounded p-1">
          {["", "critical", "warning", "info"].map((s) => (
            <button key={s} onClick={() => setSevFilter(s)} className={`px-3 py-1 text-xs font-mono rounded capitalize transition-all ${sevFilter === s ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{s || "All"}</button>
          ))}
        </div>
        <div className="flex gap-1 bg-black/30 rounded p-1">
          {[["all", undefined], ["active", false], ["acked", true]].map(([label, val]) => (
            <button key={label as string} onClick={() => setAckFilter(val as any)} className={`px-3 py-1 text-xs font-mono rounded transition-all ${ackFilter === val ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{label as string}</button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="glass-panel h-20 rounded-lg animate-pulse" />)}</div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence>
            {(alerts ?? []).map((alert, i) => {
              const cfg = SEV_CONFIG[alert.severity as keyof typeof SEV_CONFIG] ?? SEV_CONFIG.info;
              const Icon = cfg.icon;
              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ delay: i * 0.03 }}
                  className={`glass-panel rounded-lg p-4 border-l-2 ${cfg.bg} ${alert.acknowledged ? "opacity-50" : ""}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${cfg.iconColor}`} />
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-xs font-mono font-bold uppercase ${cfg.color}`}>{alert.severity}</span>
                          <span className="text-xs font-mono text-foreground">{alert.service}</span>
                          <span className="text-xs font-mono text-muted-foreground">·</span>
                          <span className="text-xs font-mono text-muted-foreground">{alert.metric}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground">
                          <span>
                            <span className={cfg.color}>{alert.currentValue.toFixed(1)}{alert.unit}</span>
                            <span className="text-muted-foreground/50"> / threshold {alert.threshold}{alert.unit}</span>
                          </span>
                          <span>CORR: {alert.correlationId}</span>
                          <span>{new Date(alert.alertTime).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    </div>
                    {!alert.acknowledged && (
                      <button
                        onClick={() => handleAck(alert.id)}
                        disabled={ackMutation.isPending}
                        className="flex items-center gap-1 text-xs font-mono px-3 py-1.5 rounded border border-[#10b981]/30 text-[#10b981] hover:bg-[#10b981]/10 transition-colors shrink-0 ml-4"
                      >
                        <CheckCircle className="w-3 h-3" />
                        ACK
                      </button>
                    )}
                    {alert.acknowledged && (
                      <span className="text-xs font-mono text-muted-foreground shrink-0 ml-4">
                        Acked {alert.acknowledgedAt ? new Date(alert.acknowledgedAt).toLocaleTimeString() : ""}
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {(alerts ?? []).length === 0 && (
            <div className="text-center py-16 text-muted-foreground font-mono glass-panel rounded-lg">No alerts found</div>
          )}
        </div>
      )}
    </div>
  );
}
