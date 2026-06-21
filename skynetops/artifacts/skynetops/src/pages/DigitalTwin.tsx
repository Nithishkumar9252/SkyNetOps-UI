import { useGetDigitalTwin } from "@workspace/api-client-react";
import { motion } from "framer-motion";

const RISK_COLOR: Record<string, string> = {
  low: "#10b981",
  medium: "#f59e0b",
  high: "#f97316",
  critical: "#ef4444",
};

const STATUS_COLOR: Record<string, string> = {
  healthy: "#10b981",
  degraded: "#f59e0b",
  critical: "#ef4444",
  unknown: "#6b7280",
};

const NODE_POSITIONS: Record<string, { x: number; y: number }> = {
  cart: { x: 120, y: 80 },
  payment: { x: 340, y: 80 },
  shipping: { x: 560, y: 80 },
  user: { x: 230, y: 240 },
  catalogue: { x: 450, y: 240 },
  ratings: { x: 680, y: 160 },
  dispatch: { x: 680, y: 320 },
  redis: { x: 120, y: 400 },
  mongodb: { x: 340, y: 400 },
  rabbitmq: { x: 560, y: 400 },
};

export default function DigitalTwin() {
  const { data, isLoading } = useGetDigitalTwin();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-48 bg-white/5 rounded animate-pulse" />
        <div className="glass-panel rounded-lg h-[500px] animate-pulse" />
      </div>
    );
  }

  const nodes = data?.nodes ?? [];
  const edges = data?.edges ?? [];

  const getPos = (name: string) => NODE_POSITIONS[name] ?? { x: 300, y: 300 };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight neon-glow">DIGITAL TWIN</h1>
        <p className="text-xs text-muted-foreground font-mono mt-1">Service dependency graph · Live cascade risk analysis</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {nodes.slice(0, 3).map((node) => (
          <div key={node.name} className="glass-panel rounded-lg p-3" style={{ borderLeftColor: STATUS_COLOR[node.status] ?? "#6b7280", borderLeftWidth: 2 }}>
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono font-medium text-sm">{node.name}</span>
              <span className="text-xs font-mono" style={{ color: STATUS_COLOR[node.status] ?? "#6b7280" }}>{node.status}</span>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground">
              <span>Health: <span className="text-foreground">{node.healthScore.toFixed(1)}%</span></span>
              <span>Impact: <span className="text-foreground">{node.dependencyImpact}</span></span>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel rounded-lg p-4">
        <div className="text-xs font-mono text-muted-foreground mb-4 uppercase tracking-wider">Service Dependency Graph</div>
        <div className="relative overflow-hidden" style={{ height: 500 }}>
          <svg width="100%" height="100%" viewBox="0 0 820 480" className="absolute inset-0">
            <defs>
              <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="hsl(190 90% 55% / 0.4)" />
              </marker>
              {Object.values(RISK_COLOR).map((c) => (
                <filter key={c} id={`glow-${c.replace("#", "")}`}>
                  <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                  <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              ))}
            </defs>

            {edges.map((edge, i) => {
              const from = getPos(edge.from);
              const to = getPos(edge.to);
              const color = RISK_COLOR[edge.cascadeRisk] ?? "#6b7280";
              const mx = (from.x + to.x) / 2;
              const my = (from.y + to.y) / 2;
              return (
                <g key={i}>
                  <motion.path
                    d={`M ${from.x + 45} ${from.y + 18} Q ${mx} ${my - 20} ${to.x - 45} ${to.y + 18}`}
                    fill="none"
                    stroke={color}
                    strokeWidth={1.5}
                    strokeOpacity={0.6}
                    strokeDasharray="4 4"
                    markerEnd="url(#arrowhead)"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.7 }}
                    transition={{ duration: 1, delay: i * 0.1 }}
                  />
                  <text x={mx} y={my - 24} textAnchor="middle" fontSize="9" fill={color} fontFamily="monospace" opacity={0.8}>
                    {edge.latency}ms
                  </text>
                </g>
              );
            })}

            {nodes.map((node, i) => {
              const { x, y } = getPos(node.name);
              const color = STATUS_COLOR[node.status] ?? "#6b7280";
              return (
                <motion.g
                  key={node.name}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <rect x={x - 45} y={y - 18} width={90} height={36} rx={4}
                    fill="hsl(230 40% 7% / 0.9)" stroke={color} strokeWidth={1.5}
                    filter={`url(#glow-${color.replace("#", "")})`}
                  />
                  <text x={x} y={y - 4} textAnchor="middle" fontSize="11" fill="#e2e8f0" fontFamily="monospace" fontWeight="600">
                    {node.name}
                  </text>
                  <text x={x} y={y + 10} textAnchor="middle" fontSize="9" fill={color} fontFamily="monospace">
                    {node.healthScore.toFixed(0)}%
                  </text>
                  <circle cx={x + 37} cy={y - 12} r={5} fill={color} opacity={0.8}>
                    <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
                  </circle>
                </motion.g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="glass-panel rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-white/5 text-xs font-mono text-muted-foreground uppercase tracking-wider">Dependency Risk Matrix</div>
        <table className="w-full text-xs font-mono">
          <thead><tr className="border-b border-white/5">{["From", "To", "Health Score", "Latency", "Cascade Risk"].map((h) => <th key={h} className="px-4 py-2 text-left text-muted-foreground">{h}</th>)}</tr></thead>
          <tbody>
            {edges.map((e, i) => (
              <tr key={i} className="border-b border-white/3 hover:bg-white/3">
                <td className="px-4 py-2 text-primary">{e.from}</td>
                <td className="px-4 py-2 text-primary">{e.to}</td>
                <td className="px-4 py-2">
                  <div className="flex items-center gap-2">
                    <div className="w-16 bg-white/5 rounded-full h-1.5"><div className="h-full rounded-full" style={{ width: `${e.healthScore}%`, background: STATUS_COLOR.healthy }} /></div>
                    <span>{e.healthScore.toFixed(1)}%</span>
                  </div>
                </td>
                <td className="px-4 py-2">{e.latency}ms</td>
                <td className="px-4 py-2"><span style={{ color: RISK_COLOR[e.cascadeRisk] }} className="font-bold uppercase">{e.cascadeRisk}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
