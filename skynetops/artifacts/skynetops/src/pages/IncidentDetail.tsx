import { useGetIncident, useGetIncidentRca, getGetIncidentQueryKey } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { ArrowLeft, Brain, Shield, AlertTriangle, CheckCircle, Search, ChevronRight, Clock } from "lucide-react";
import { Link, useParams } from "wouter";

const SEVERITY_CONFIG = {
  P1: { color: "text-[#ef4444]", border: "border-[#ef4444]/30" },
  P2: { color: "text-[#f97316]", border: "border-[#f97316]/30" },
  P3: { color: "text-[#eab308]", border: "border-[#eab308]/30" },
  P4: { color: "text-[#3b82f6]", border: "border-[#3b82f6]/30" },
};

function Section({ icon: Icon, title, items, color = "text-primary" }: { icon: any; title: string; items: string[]; color?: string }) {
  return (
    <div className="glass-panel rounded-lg p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="font-mono text-sm font-semibold uppercase tracking-wider">{title}</span>
      </div>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
            <ChevronRight className={`w-3 h-3 mt-0.5 shrink-0 ${color}`} />
            <span className="font-mono text-xs leading-relaxed">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function IncidentDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id ?? "0");

  const { data: incident, isLoading: incLoading } = useGetIncident(id, { query: { enabled: !!id, queryKey: getGetIncidentQueryKey(id) } });
  const { data: rca, isLoading: rcaLoading } = useGetIncidentRca(id, { query: { enabled: !!id } });

  if (incLoading || rcaLoading) {
    return <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="glass-panel h-32 rounded-lg animate-pulse" />)}</div>;
  }

  if (!incident || !rca) {
    return <div className="text-center py-16 text-muted-foreground font-mono">Incident not found</div>;
  }

  const sev = SEVERITY_CONFIG[incident.severity as keyof typeof SEVERITY_CONFIG] ?? SEVERITY_CONFIG.P4;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/incidents">
          <button className="flex items-center gap-1 text-xs font-mono text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="w-3 h-3" /> Incidents
          </button>
        </Link>
        <span className="text-muted-foreground/40">/</span>
        <span className="font-mono text-xs text-muted-foreground">{incident.incidentId}</span>
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`glass-panel rounded-lg p-5 border-l-4 ${sev.border}`}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`font-mono text-xs font-bold ${sev.color}`}>{incident.severity}</span>
              <span className="font-mono text-xs text-muted-foreground">{incident.incidentId}</span>
              <span className="font-mono text-xs text-muted-foreground">/ {incident.service}</span>
            </div>
            <h2 className="text-lg font-bold">{rca.summary}</h2>
          </div>
          <div className="text-right">
            <div className="text-xs font-mono text-muted-foreground">CONFIDENCE</div>
            <div className="text-xl font-bold font-mono text-primary">{incident.confidenceScore.toFixed(1)}%</div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-xs font-mono">
          <div><span className="text-muted-foreground">STATUS: </span><span className="text-foreground">{incident.status.toUpperCase()}</span></div>
          <div><span className="text-muted-foreground">ASSIGNEE: </span><span className="text-foreground">{incident.assignee ?? "Unassigned"}</span></div>
          <div><span className="text-muted-foreground">BLAST RADIUS: </span><span className="text-foreground">{incident.blastRadius}</span></div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Brain className="w-4 h-4 text-primary" />
            <span className="font-mono text-sm font-semibold uppercase tracking-wider">Root Cause Analysis</span>
            <span className="ml-auto text-xs font-mono text-muted-foreground">AI-Generated · {new Date(rca.generatedAt ?? "").toLocaleTimeString()}</span>
          </div>
          <p className="text-sm text-muted-foreground font-mono leading-relaxed">{rca.rootCause}</p>
        </motion.div>

        <div className="grid grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Section icon={Search} title="Investigation Findings" items={rca.investigationFindings} />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Section icon={AlertTriangle} title="Evidence" items={rca.evidence} color="text-[#f59e0b]" />
          </motion.div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-panel rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-[#ef4444]" />
              <span className="font-mono text-sm font-semibold uppercase tracking-wider">Business Impact</span>
            </div>
            <p className="text-xs font-mono text-muted-foreground leading-relaxed">{incident.businessImpact}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-panel rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-4 h-4 text-[#f59e0b]" />
              <span className="font-mono text-sm font-semibold uppercase tracking-wider">User Impact</span>
            </div>
            <p className="text-xs font-mono text-muted-foreground leading-relaxed">{incident.userImpact}</p>
          </motion.div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <Section icon={CheckCircle} title="Recommended Remediation" items={rca.remediationSteps} color="text-[#10b981]" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Section icon={Shield} title="Preventive Actions" items={rca.preventiveActions} color="text-[#a78bfa]" />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
