import { useGetExecutiveSummary, useGetExecutiveTrends, getGetExecutiveTrendsQueryKey } from "@workspace/api-client-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { motion } from "framer-motion";
import { useState } from "react";
import { Shield, Clock, TrendingDown, DollarSign, Activity, AlertTriangle } from "lucide-react";

export default function Executive() {
  const [period, setPeriod] = useState<"7d" | "30d" | "90d">("30d");
  const { data: summary, isLoading } = useGetExecutiveSummary();
  const { data: trends } = useGetExecutiveTrends({ period } as any, { query: { queryKey: getGetExecutiveTrendsQueryKey({ period } as any) } });

  const STATS = summary ? [
    { label: "SLA Compliance", value: `${summary.sla.toFixed(3)}%`, icon: Shield, color: "text-[#10b981]", target: "99.9%" },
    { label: "MTTR", value: `${summary.mttr.toFixed(1)} min`, icon: Clock, color: "text-[#a78bfa]", target: "Target: <15min" },
    { label: "Risk Index", value: summary.riskIndex.toFixed(1), icon: AlertTriangle, color: summary.riskIndex > 50 ? "text-[#ef4444]" : "text-[#f59e0b]", target: "Lower is better" },
    { label: "Cost Savings", value: `$${summary.costOptimizationSavings.toLocaleString()}`, icon: DollarSign, color: "text-[#10b981]", target: "This month" },
    { label: "Availability", value: `${summary.availability.toFixed(3)}%`, icon: Activity, color: "text-primary", target: "99.9% target" },
    { label: "Error Budget", value: `${summary.errorBudget.toFixed(1)}%`, icon: TrendingDown, color: summary.errorBudget < 20 ? "text-[#ef4444]" : "text-[#10b981]", target: "Remaining" },
  ] : [];

  const chartStyle = { background: "hsl(230 40% 7%)", border: "1px solid hsl(230 30% 15%)", borderRadius: "4px", fontSize: "11px", fontFamily: "monospace" };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight neon-glow">EXECUTIVE DASHBOARD</h1>
          <p className="text-xs text-muted-foreground font-mono mt-1">Business intelligence · SLA & reliability metrics</p>
        </div>
        <div className="flex gap-1 bg-black/30 rounded p-1">
          {(["7d", "30d", "90d"] as const).map((p) => (
            <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1 text-xs font-mono rounded transition-all ${period === p ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{p}</button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-3 gap-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="glass-panel h-24 rounded-lg animate-pulse" />)}</div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {STATS.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-panel rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <s.icon className={`w-4 h-4 ${s.color}`} />
                <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{s.label}</span>
              </div>
              <div className={`text-2xl font-bold font-mono ${s.color}`}>{s.value}</div>
              <div className="text-xs font-mono text-muted-foreground/60 mt-1">{s.target}</div>
            </motion.div>
          ))}
        </div>
      )}

      {summary && (
        <div className="glass-panel rounded-lg p-4">
          <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">Incident Resolution</div>
          <div className="flex items-center gap-6">
            <div>
              <div className="text-3xl font-bold font-mono text-primary">{summary.totalIncidents}</div>
              <div className="text-xs font-mono text-muted-foreground">Total Incidents</div>
            </div>
            <div className="flex-1 bg-white/5 rounded-full h-3 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(summary.resolvedIncidents / summary.totalIncidents) * 100}%` }}
                className="h-full rounded-full bg-[#10b981]"
                transition={{ duration: 1 }}
              />
            </div>
            <div>
              <div className="text-3xl font-bold font-mono text-[#10b981]">{summary.resolvedIncidents}</div>
              <div className="text-xs font-mono text-muted-foreground">Resolved</div>
            </div>
          </div>
        </div>
      )}

      {trends && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { title: "Incident Trend", data: trends.incidentTrend, color: "hsl(350 80% 55%)", unit: "/day" },
            { title: "Availability Trend", data: trends.availabilityTrend, color: "hsl(150 80% 50%)", unit: "%" },
            { title: "MTTR Trend", data: trends.mttrTrend, color: "hsl(190 90% 55%)", unit: "min" },
          ].map(({ title, data, color, unit }) => (
            <div key={title} className="glass-panel rounded-lg p-4">
              <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">{title}</div>
              <ResponsiveContainer width="100%" height={120}>
                <AreaChart data={data.map((d) => ({ ...d, time: new Date(d.timestamp).toLocaleDateString([], { month: "short", day: "numeric" }) }))}>
                  <defs>
                    <linearGradient id={`exec-${title}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" tick={{ fontSize: 9, fontFamily: "monospace", fill: "hsl(210 20% 65%)" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 9, fontFamily: "monospace", fill: "hsl(210 20% 65%)" }} tickLine={false} axisLine={false} width={30} />
                  <Tooltip contentStyle={chartStyle} formatter={(v: any) => [`${Number(v).toFixed(2)}${unit}`, title]} />
                  <Area type="monotone" dataKey="value" stroke={color} fill={`url(#exec-${title})`} strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
