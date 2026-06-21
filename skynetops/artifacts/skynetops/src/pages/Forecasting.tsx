import { useGetForecasting } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, AlertTriangle } from "lucide-react";

const RISK_CONFIG: Record<string, { color: string; bg: string }> = {
  low: { color: "text-[#10b981]", bg: "bg-[#10b981]/10" },
  medium: { color: "text-[#f59e0b]", bg: "bg-[#f59e0b]/10" },
  high: { color: "text-[#f97316]", bg: "bg-[#f97316]/10" },
  critical: { color: "text-[#ef4444]", bg: "bg-[#ef4444]/10" },
};

const METRIC_CONFIG: Record<string, { label: string; unit: string }> = {
  cpu: { label: "CPU", unit: "%" },
  memory: { label: "Memory", unit: "%" },
  disk: { label: "Disk", unit: "%" },
  failure_probability: { label: "Failure Risk", unit: "%" },
};

function ForecastBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = Math.min(100, (value / max) * 100);
  const color = value > 90 ? "#ef4444" : value > 75 ? "#f97316" : value > 60 ? "#f59e0b" : "hsl(190 90% 55%)";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-white/5 rounded-full h-1.5 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8 }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
      <span className="text-xs font-mono w-12 text-right">{value.toFixed(1)}%</span>
    </div>
  );
}

export default function Forecasting() {
  const { data: forecasts, isLoading } = useGetForecasting();

  const grouped = (forecasts ?? []).reduce<Record<string, typeof forecasts>>((acc, f) => {
    if (!f) return acc;
    if (!acc[f.service]) acc[f.service] = [];
    acc[f.service]!.push(f);
    return acc;
  }, {});

  const criticalForecasts = (forecasts ?? []).filter((f) => f.risk === "critical" || f.risk === "high");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight neon-glow">AI FORECASTING</h1>
          <p className="text-xs text-muted-foreground font-mono mt-1">Predictive analysis · 15m / 30m / 60m horizons</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-[#a78bfa]">
          <AlertTriangle className="w-3 h-3" />
          {criticalForecasts.length} high-risk predictions
        </div>
      </div>

      {criticalForecasts.length > 0 && (
        <div className="glass-panel rounded-lg p-4 border border-[#ef4444]/20">
          <div className="text-xs font-mono text-[#ef4444] uppercase tracking-wider mb-3">Critical Forecasts</div>
          <div className="grid grid-cols-2 gap-2">
            {criticalForecasts.slice(0, 4).map((f, i) => (
              <div key={i} className="bg-[#ef4444]/5 rounded p-2 border border-[#ef4444]/10 text-xs font-mono">
                <span className="text-[#ef4444]">{f.service}</span>
                <span className="text-muted-foreground"> · {METRIC_CONFIG[f.metric]?.label}</span>
                <span className="text-foreground ml-2">{f.current.toFixed(1)}% → {f.forecast60m.toFixed(1)}%</span>
                <span className="text-muted-foreground ml-1">in 60m</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="glass-panel h-40 rounded-lg animate-pulse" />)}</div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(grouped).map(([service, items], si) => (
            <motion.div key={service} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: si * 0.05 }} className="glass-panel rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono font-semibold text-sm">{service}</span>
                <div className="flex gap-1">
                  {items?.map((f) => f && (
                    <span key={f.metric} className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${RISK_CONFIG[f.risk]?.bg} ${RISK_CONFIG[f.risk]?.color}`}>
                      {METRIC_CONFIG[f.metric]?.label}
                    </span>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                {items?.map((f) => f && (
                  <div key={f.metric}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                        {f.trend === "rising" && <TrendingUp className="w-3 h-3 text-[#ef4444]" />}
                        {f.trend === "falling" && <TrendingDown className="w-3 h-3 text-[#10b981]" />}
                        {f.trend === "stable" && <Minus className="w-3 h-3 text-[#3b82f6]" />}
                        {METRIC_CONFIG[f.metric]?.label}
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground">Confidence: {f.confidence.toFixed(0)}%</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1 mb-1">
                      {[["15m", f.forecast15m], ["30m", f.forecast30m], ["60m", f.forecast60m]].map(([label, val]) => (
                        <div key={label as string} className="bg-black/20 rounded p-1.5 text-center">
                          <div className="text-[9px] font-mono text-muted-foreground">{label as string}</div>
                          <div className={`text-xs font-mono font-bold ${(val as number) > 90 ? "text-[#ef4444]" : (val as number) > 75 ? "text-[#f59e0b]" : "text-foreground"}`}>{(val as number).toFixed(1)}%</div>
                        </div>
                      ))}
                    </div>
                    <ForecastBar value={f.forecast60m} />
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
