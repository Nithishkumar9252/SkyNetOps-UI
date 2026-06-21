import { useListNodes, useListPods, useListDeployments, useGetKubernetesSummary, useRestartDeployment, useScaleDeployment, useDeletePod } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Server, RefreshCw, TrendingUp, Trash2, AlertTriangle, CheckCircle, X } from "lucide-react";

type Action = { type: "restart" | "scale" | "delete"; target: string; replicas?: number };

function ApprovalModal({ action, onApprove, onCancel }: { action: Action; onApprove: (reason: string) => void; onCancel: () => void }) {
  const [reason, setReason] = useState("");
  const [replicas, setReplicas] = useState(action.replicas ?? 2);
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-panel rounded-lg p-6 w-96 border border-[#f59e0b]/30">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-[#f59e0b]" />
          <span className="font-mono font-semibold uppercase">Approval Required</span>
          <button onClick={onCancel} className="ml-auto"><X className="w-4 h-4 text-muted-foreground hover:text-foreground" /></button>
        </div>
        <p className="text-sm font-mono text-muted-foreground mb-4">
          {action.type === "restart" && `Restart deployment: ${action.target}`}
          {action.type === "scale" && `Scale deployment: ${action.target}`}
          {action.type === "delete" && `Delete pod: ${action.target}`}
        </p>
        {action.type === "scale" && (
          <div className="mb-4">
            <label className="text-xs font-mono text-muted-foreground block mb-1">Replicas</label>
            <input type="number" min={0} max={10} value={replicas} onChange={(e) => setReplicas(+e.target.value)} className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm font-mono" />
          </div>
        )}
        <div className="mb-4">
          <label className="text-xs font-mono text-muted-foreground block mb-1">Reason (required)</label>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why is this action needed?" className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm font-mono resize-none h-20" />
        </div>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 px-4 py-2 text-sm font-mono border border-white/10 rounded hover:bg-white/5 transition-colors">Cancel</button>
          <button disabled={!reason.trim()} onClick={() => onApprove(reason)} className="flex-1 px-4 py-2 text-sm font-mono bg-[#f59e0b]/20 text-[#f59e0b] border border-[#f59e0b]/30 rounded hover:bg-[#f59e0b]/30 transition-colors disabled:opacity-40">Approve & Execute</button>
        </div>
      </motion.div>
    </div>
  );
}

export default function Kubernetes() {
  const [tab, setTab] = useState<"nodes" | "pods" | "deployments">("nodes");
  const [pendingAction, setPendingAction] = useState<Action | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const { data: summary } = useGetKubernetesSummary();
  const { data: nodes, isLoading: nodesLoading } = useListNodes();
  const { data: pods, isLoading: podsLoading } = useListPods({} as any);
  const { data: deployments, isLoading: deplLoading } = useListDeployments();
  const restartMut = useRestartDeployment();
  const scaleMut = useScaleDeployment();
  const deleteMut = useDeletePod();

  const handleApprove = (reason: string) => {
    if (!pendingAction) return;
    const onSuccess = (data: any) => { setResult(data.message); setPendingAction(null); setTimeout(() => setResult(null), 4000); };
    const onError = () => { setResult("Action failed"); setPendingAction(null); };
    if (pendingAction.type === "restart") restartMut.mutate({ name: pendingAction.target, data: { approved: true, reason } }, { onSuccess, onError });
    if (pendingAction.type === "scale") scaleMut.mutate({ name: pendingAction.target, data: { approved: true, reason, replicas: pendingAction.replicas ?? 2 } }, { onSuccess, onError });
    if (pendingAction.type === "delete") deleteMut.mutate({ name: pendingAction.target, data: { approved: true, reason } }, { onSuccess, onError });
  };

  const statusColor: Record<string, string> = {
    Ready: "text-[#10b981]", Running: "text-[#10b981]", success: "text-[#10b981]",
    NotReady: "text-[#ef4444]", Failed: "text-[#ef4444]", CrashLoopBackOff: "text-[#ef4444]",
    Pending: "text-[#f59e0b]", Terminating: "text-[#f59e0b]", Unknown: "text-muted-foreground",
  };

  return (
    <div className="space-y-4">
      {pendingAction && <ApprovalModal action={pendingAction} onApprove={handleApprove} onCancel={() => setPendingAction(null)} />}
      {result && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-[#10b981]/10 border border-[#10b981]/30 rounded p-3 text-xs font-mono text-[#10b981] flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />{result}
        </motion.div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight neon-glow">KUBERNETES CONTROL CENTER</h1>
          <p className="text-xs text-muted-foreground font-mono mt-1">Cluster management · Actions require approval</p>
        </div>
      </div>

      {summary && (
        <div className="grid grid-cols-6 gap-2">
          {[
            { label: "Nodes", value: `${summary.readyNodes}/${summary.totalNodes}`, ok: summary.readyNodes === summary.totalNodes },
            { label: "Pods", value: `${summary.runningPods}/${summary.totalPods}`, ok: summary.runningPods === summary.totalPods },
            { label: "Deployments", value: `${summary.healthyDeployments}/${summary.totalDeployments}`, ok: summary.healthyDeployments === summary.totalDeployments },
            { label: "Services", value: summary.totalServices, ok: true },
            { label: "Ingresses", value: summary.totalIngresses, ok: true },
          ].map((item) => (
            <div key={item.label} className="glass-panel rounded p-3">
              <div className="text-xs font-mono text-muted-foreground">{item.label}</div>
              <div className={`text-xl font-bold font-mono ${item.ok ? "text-[#10b981]" : "text-[#ef4444]"}`}>{item.value}</div>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-1 bg-black/30 rounded p-1 w-fit">
        {(["nodes", "pods", "deployments"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-1.5 text-xs font-mono rounded capitalize transition-all ${tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{t}</button>
        ))}
      </div>

      {tab === "nodes" && (
        <div className="glass-panel rounded-lg overflow-hidden">
          <table className="w-full text-xs font-mono">
            <thead><tr className="border-b border-white/5">{["Name", "Status", "Roles", "CPU", "Memory", "Pods", "Version", "Age"].map((h) => <th key={h} className="px-4 py-3 text-left text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr></thead>
            <tbody>
              {nodesLoading ? <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr> :
                (nodes ?? []).map((node) => (
                  <tr key={node.name} className="border-b border-white/3 hover:bg-white/3">
                    <td className="px-4 py-3 font-medium">{node.name}</td>
                    <td className="px-4 py-3 "><span className={statusColor[node.status] ?? "text-muted-foreground"}>{node.status}</span></td>
                    <td className="px-4 py-3 text-muted-foreground">{node.roles.join(", ")}</td>
                    <td className="px-4 py-3">{node.cpu.toFixed(1)}%</td>
                    <td className="px-4 py-3">{node.memory.toFixed(1)}%</td>
                    <td className="px-4 py-3">{node.pods}</td>
                    <td className="px-4 py-3 text-muted-foreground">{node.version}</td>
                    <td className="px-4 py-3 text-muted-foreground">{node.age}</td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}

      {tab === "pods" && (
        <div className="glass-panel rounded-lg overflow-hidden">
          <table className="w-full text-xs font-mono">
            <thead><tr className="border-b border-white/5">{["Name", "Namespace", "Status", "Ready", "Restarts", "Node", "CPU", "Memory", "Actions"].map((h) => <th key={h} className="px-4 py-3 text-left text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr></thead>
            <tbody>
              {podsLoading ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr> :
                (pods ?? []).map((pod) => (
                  <tr key={pod.name} className="border-b border-white/3 hover:bg-white/3">
                    <td className="px-4 py-3 font-medium max-w-[160px] truncate">{pod.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{pod.namespace}</td>
                    <td className="px-4 py-3"><span className={statusColor[pod.status] ?? "text-muted-foreground"}>{pod.status}</span></td>
                    <td className="px-4 py-3">{pod.ready}</td>
                    <td className="px-4 py-3"><span className={pod.restarts > 5 ? "text-[#ef4444]" : pod.restarts > 0 ? "text-[#f59e0b]" : "text-muted-foreground"}>{pod.restarts}</span></td>
                    <td className="px-4 py-3 text-muted-foreground">{pod.node}</td>
                    <td className="px-4 py-3">{pod.cpu}</td>
                    <td className="px-4 py-3">{pod.memory}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => setPendingAction({ type: "delete", target: pod.name })} className="p-1 hover:text-[#ef4444] text-muted-foreground transition-colors"><Trash2 className="w-3 h-3" /></button>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}

      {tab === "deployments" && (
        <div className="glass-panel rounded-lg overflow-hidden">
          <table className="w-full text-xs font-mono">
            <thead><tr className="border-b border-white/5">{["Name", "Ready", "Up-To-Date", "Available", "Image", "Revision", "Actions"].map((h) => <th key={h} className="px-4 py-3 text-left text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr></thead>
            <tbody>
              {deplLoading ? <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr> :
                (deployments ?? []).map((dep) => (
                  <tr key={dep.name} className="border-b border-white/3 hover:bg-white/3">
                    <td className="px-4 py-3 font-medium">{dep.name}</td>
                    <td className="px-4 py-3"><span className={dep.ready.startsWith("0") ? "text-[#ef4444]" : "text-[#10b981]"}>{dep.ready}</span></td>
                    <td className="px-4 py-3">{dep.upToDate}</td>
                    <td className="px-4 py-3">{dep.available}</td>
                    <td className="px-4 py-3 text-muted-foreground max-w-[160px] truncate">{dep.image}</td>
                    <td className="px-4 py-3 text-muted-foreground">rev{dep.revision}</td>
                    <td className="px-4 py-3 flex items-center gap-2">
                      <button onClick={() => setPendingAction({ type: "restart", target: dep.name })} className="p-1 hover:text-primary text-muted-foreground transition-colors" title="Restart"><RefreshCw className="w-3 h-3" /></button>
                      <button onClick={() => setPendingAction({ type: "scale", target: dep.name, replicas: dep.available + 1 })} className="p-1 hover:text-[#10b981] text-muted-foreground transition-colors" title="Scale"><TrendingUp className="w-3 h-3" /></button>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
