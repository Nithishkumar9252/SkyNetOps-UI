import { useListRecentDeployments, useGetDeploymentDefects, getGetDeploymentDefectsQueryKey } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { GitCommit, GitBranch, AlertTriangle, ChevronRight, Code } from "lucide-react";

const STATUS_CONFIG: Record<string, string> = {
  success: "text-[#10b981] bg-[#10b981]/10 border-[#10b981]/20",
  failed: "text-[#ef4444] bg-[#ef4444]/10 border-[#ef4444]/20",
  in_progress: "text-[#f59e0b] bg-[#f59e0b]/10 border-[#f59e0b]/20",
  rolled_back: "text-[#a78bfa] bg-[#a78bfa]/10 border-[#a78bfa]/20",
};

const DEF_SEV: Record<string, string> = {
  critical: "text-[#ef4444] border-[#ef4444]/30",
  high: "text-[#f97316] border-[#f97316]/30",
  medium: "text-[#f59e0b] border-[#f59e0b]/30",
  low: "text-[#3b82f6] border-[#3b82f6]/30",
};

function CodeBlock({ code, label }: { code: string; label: string }) {
  const colors: Record<string, string> = {
    "func ": "text-[#82aaff]", "return ": "text-primary", "if ": "text-[#c792ea]",
    "nil": "text-[#f78c6c]", "error": "text-[#ef4444]", "errors.New": "text-[#f78c6c]",
    "defer": "text-[#c792ea]", "ctx": "text-[#a78bfa]",
  };
  return (
    <div className="flex-1 min-w-0">
      <div className="text-[10px] font-mono text-muted-foreground mb-1 uppercase tracking-wider">{label}</div>
      <pre className="bg-black/50 rounded p-3 text-xs font-mono text-[#cdd6f4] overflow-x-auto border border-white/10 leading-relaxed whitespace-pre-wrap">{code}</pre>
    </div>
  );
}

function DefectPanel({ deploymentId }: { deploymentId: number }) {
  const { data: defects, isLoading } = useGetDeploymentDefects(deploymentId, { query: { queryKey: getGetDeploymentDefectsQueryKey(deploymentId) } });
  if (isLoading) return <div className="p-4 animate-pulse bg-white/3 rounded h-24" />;
  if (!defects?.length) return <div className="p-4 text-xs font-mono text-[#10b981]">No defects detected in this deployment</div>;
  return (
    <div className="space-y-4 p-4 bg-black/20">
      {defects.map((d, i) => (
        <div key={d.id} className={`border rounded-lg p-3 ${DEF_SEV[d.severity] ?? DEF_SEV.low} border`}>
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-3 h-3" />
            <span className="text-xs font-mono font-bold uppercase">{d.severity}</span>
            <span className="text-xs font-mono text-muted-foreground">{d.file}:{d.line}</span>
            <span className="ml-auto text-xs font-mono text-muted-foreground">Confidence: {d.confidence.toFixed(1)}%</span>
          </div>
          <p className="text-xs font-mono text-muted-foreground mb-3">{d.description}</p>
          <div className="flex gap-3">
            <CodeBlock code={d.currentCode} label="Current Code" />
            <CodeBlock code={d.suggestedCode} label="Suggested Fix" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Deployments() {
  const { data: deployments, isLoading } = useListRecentDeployments();
  const [expandedId, setExpandedId] = useState<number | null>(null);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight neon-glow">CODE DEFECT INTELLIGENCE</h1>
        <p className="text-xs text-muted-foreground font-mono mt-1">AI-powered code analysis on deployments</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="glass-panel h-20 rounded-lg animate-pulse" />)}</div>
      ) : (
        <div className="space-y-3">
          {(deployments ?? []).map((dep, i) => (
            <motion.div key={dep.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-panel rounded-lg overflow-hidden">
              <div
                className="p-4 cursor-pointer hover:bg-white/3 transition-colors"
                onClick={() => setExpandedId(expandedId === dep.id ? null : dep.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 bg-primary/10 rounded mt-0.5">
                      <GitBranch className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono font-semibold text-sm">{dep.service}</span>
                        <span className="text-xs font-mono text-primary">{dep.version}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${STATUS_CONFIG[dep.status] ?? "text-muted-foreground"}`}>{dep.status}</span>
                        <span className="text-xs font-mono text-muted-foreground uppercase">{dep.environment}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs font-mono text-muted-foreground mb-1">
                        <GitCommit className="w-3 h-3" />
                        <span className="text-primary">{dep.commitHash}</span>
                        <span className="text-muted-foreground/60 mx-1">·</span>
                        <span>{dep.commitMessage}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground/70">
                        <span>by {dep.author}</span>
                        <span>·</span>
                        <span>{new Date(dep.deployedAt).toLocaleString()}</span>
                        <span>·</span>
                        <span>{dep.changedFiles.length} files changed</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="flex items-center gap-1 text-xs font-mono text-primary hover:text-primary/80">
                      <Code className="w-3 h-3" />
                      {expandedId === dep.id ? "Hide" : "Analyze"}
                    </button>
                    <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${expandedId === dep.id ? "rotate-90" : ""}`} />
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {dep.changedFiles.map((f: string) => (
                    <span key={f} className="px-1.5 py-0.5 bg-white/5 rounded text-[10px] font-mono text-muted-foreground border border-white/10">{f}</span>
                  ))}
                </div>
              </div>
              {expandedId === dep.id && <DefectPanel deploymentId={dep.id} />}
            </motion.div>
          ))}
          {(deployments ?? []).length === 0 && <div className="text-center py-16 text-muted-foreground font-mono glass-panel rounded-lg">No deployments found</div>}
        </div>
      )}
    </div>
  );
}
