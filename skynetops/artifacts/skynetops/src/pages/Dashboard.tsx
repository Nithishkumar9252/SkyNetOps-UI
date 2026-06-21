import { useGetDashboardSummary, useGetDashboardMetrics, getGetDashboardMetricsQueryKey } from "@workspace/api-client-react";
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Activity, Server, AlertTriangle, Shield, Rocket, Clock, CheckCircle, XCircle, Wifi } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

const PERIODS = ["15m", "30m", "1h", "6h", "24h"] as const;

function StatCard({ label, value, unit, icon: Icon, color, change }: { label: string; value: string | number; unit?: string; icon: any; color: string; change?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel rounded-lg p-4 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{label}</span>
        <div className={`p-1.5 rounded ${color} bg-opacity-10`}>
          <Icon className={`w-4 h-4 ${color.replace("bg-", "text-")}`} />
        </div>
      </div>
      <div className="flex items-end gap-1">
        <span className="text-3xl font-bold font-mono">{value}</span>
        {unit && <span className="text-sm text-muted-foreground mb-1">{unit}</span>}
      </div>
      {change && <span className="text-xs text-muted-foreground">{change}</span>}
    </motion.div>
  );
}

const CHART_COLORS = {
  cpu: "hsl(190 90% 55%)",
  memory: "hsl(320 80% 60%)",
  disk: "hsl(45 90% 55%)",
  network: "hsl(150 80% 50%)",
  http4xx: "hsl(45 90% 55%)",
  http5xx: "hsl(350 80% 55%)",
  responseTime: "hsl(280 80% 60%)",
  requestVolume: "hsl(190 90% 55%)",
};

function MetricChart({ title, data, color, unit }: { title: string; data: { timestamp: string; value: number }[]; color: string; unit?: string }) {
  const formatted = data.map((d) => ({ ...d, time: new Date(d.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }));
  return (
    <div className="glass-panel rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{title}</span>
        <span className="text-xs font-mono" style={{ color }}>{formatted[formatted.length - 1]?.value?.toFixed(1)}{unit}</span>
      </div>
      <ResponsiveContainer width="100%" height={80}>
        <AreaChart data={formatted}>
          <defs>
            <linearGradient id={`grad-${title}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="value" stroke={color} fill={`url(#grad-${title})`} strokeWidth={1.5} dot={false} />
          <Tooltip contentStyle={{ background: "hsl(230 40% 7%)", border: "1px solid hsl(230 30% 15%)", borderRadius: "4px", fontSize: "11px", fontFamily: "monospace" }} formatter={(v: any) => [`${Number(v).toFixed(1)}${unit ?? ""}`, title]} labelFormatter={(l) => l} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function Dashboard() {
  const [period, setPeriod] = useState<string>("1h");
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary({ query: { refetchInterval: 30000 } });
  const { data: metrics } = useGetDashboardMetrics({ period } as any, { query: { refetchInterval: 30000, queryKey: getGetDashboardMetricsQueryKey({ period } as any) } });

  const stats = [
    { label: "Total Services", value: summary?.totalServices ?? "—", icon: Server, color: "bg-primary", change: "10 microservices monitored" },
    { label: "Healthy", value: summary?.healthyServices ?? "—", icon: CheckCircle, color: "bg-[#10b981]", change: `${summary ? Math.round((summary.healthyServices / summary.totalServices) * 100) : "—"}% healthy` },
    { label: "Critical Alerts", value: summary?.criticalAlerts ?? "—", icon: AlertTriangle, color: "bg-[#ef4444]", change: "Unacknowledged" },
    { label: "Open Incidents", value: summary?.openIncidents ?? "—", icon: XCircle, color: "bg-[#f59e0b]", change: "Requiring action" },
    { label: "Active Deployments", value: summary?.activeDeployments ?? "—", icon: Rocket, color: "bg-primary", change: "Across all services" },
    { label: "MTTR", value: summary?.mttr?.toFixed(1) ?? "—", unit: "min", icon: Clock, color: "bg-[#a78bfa]", change: "Mean time to recovery" },
    { label: "SLA Compliance", value: summary?.slaCompliance?.toFixed(2) ?? "—", unit: "%", icon: Shield, color: "bg-[#10b981]", change: "30-day rolling" },
    { label: "Error Rate", value: summary?.errorRate?.toFixed(3) ?? "—", unit: "%", icon: Activity, color: "bg-[#f59e0b]", change: "Across all services" },
    { label: "Availability", value: summary?.availability?.toFixed(3) ?? "—", unit: "%", icon: Wifi, color: "bg-[#10b981]", change: "Global average" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight neon-glow">COMMAND DASHBOARD</h1>
          <p className="text-xs text-muted-foreground font-mono mt-1">Real-time infrastructure overview · Auto-refreshes every 30s</p>
        </div>
        <div className="flex items-center gap-1 bg-black/30 rounded p-1">
          {PERIODS.map((p) => (
            <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1 text-xs font-mono rounded transition-all ${period === p ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{p}</button>
          ))}
        </div>
      </div>

      {summaryLoading ? (
        <div className="grid grid-cols-3 lg:grid-cols-5 xl:grid-cols-9 gap-3">
          {Array.from({ length: 9 }).map((_, i) => <div key={i} className="glass-panel rounded-lg h-28 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {stats.map((s, i) => <StatCard key={s.label} {...s} />)}
        </div>
      )}

      {metrics && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <MetricChart title="CPU Usage" data={metrics.cpu} color={CHART_COLORS.cpu} unit="%" />
          <MetricChart title="Memory Usage" data={metrics.memory} color={CHART_COLORS.memory} unit="%" />
          <MetricChart title="Disk Usage" data={metrics.disk} color={CHART_COLORS.disk} unit="%" />
          <MetricChart title="Network I/O" data={metrics.network} color={CHART_COLORS.network} unit="MB/s" />
          <MetricChart title="HTTP 4xx" data={metrics.http4xx} color={CHART_COLORS.http4xx} unit="/min" />
          <MetricChart title="HTTP 5xx" data={metrics.http5xx} color={CHART_COLORS.http5xx} unit="/min" />
          <MetricChart title="Response Time" data={metrics.responseTime} color={CHART_COLORS.responseTime} unit="ms" />
          <MetricChart title="Request Volume" data={metrics.requestVolume} color={CHART_COLORS.requestVolume} unit="/min" />
        </div>
      )}
    </div>
  );
}
