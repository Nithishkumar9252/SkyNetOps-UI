import { useListTickets, useCreateTicket, getListTicketsQueryKey } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Ticket, Plus, X, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const STATUS_CONFIG = {
  open: { color: "text-[#ef4444]", bg: "bg-[#ef4444]/10 border-[#ef4444]/20", icon: AlertTriangle },
  assigned: { color: "text-[#f59e0b]", bg: "bg-[#f59e0b]/10 border-[#f59e0b]/20", icon: Clock },
  resolved: { color: "text-[#10b981]", bg: "bg-[#10b981]/10 border-[#10b981]/20", icon: CheckCircle },
};

const PRIORITY_COLOR: Record<string, string> = {
  P1: "text-[#ef4444]", P2: "text-[#f97316]", P3: "text-[#eab308]", P4: "text-[#3b82f6]",
};

export default function ServiceNow() {
  const [tab, setTab] = useState<"" | "open" | "assigned" | "resolved">("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", priority: "P3", assignee: "" });
  const qc = useQueryClient();
  const createMut = useCreateTicket();

  const params: any = {};
  if (tab) params.status = tab;

  const { data: tickets, isLoading } = useListTickets(params as any);

  const handleCreate = () => {
    createMut.mutate({ data: { title: form.title, description: form.description, priority: form.priority as any, assignee: form.assignee } }, {
      onSuccess: () => {
        setShowCreate(false);
        setForm({ title: "", description: "", priority: "P3", assignee: "" });
        qc.invalidateQueries({ queryKey: getListTicketsQueryKey() });
      }
    });
  };

  const counts = { open: (tickets ?? []).filter((t) => t.status === "open").length, assigned: (tickets ?? []).filter((t) => t.status === "assigned").length, resolved: (tickets ?? []).filter((t) => t.status === "resolved").length };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight neon-glow">SERVICENOW</h1>
          <p className="text-xs text-muted-foreground font-mono mt-1">Ticket management · Incident escalation</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-3 py-2 text-xs font-mono bg-primary/10 text-primary border border-primary/30 rounded hover:bg-primary/20 transition-colors"
        >
          <Plus className="w-3 h-3" />
          Create Ticket
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {(["open", "assigned", "resolved"] as const).map((status) => {
          const cfg = STATUS_CONFIG[status];
          return (
            <div key={status} className="glass-panel rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <cfg.icon className={`w-4 h-4 ${cfg.color}`} />
                <span className="text-xs font-mono text-muted-foreground uppercase">{status}</span>
              </div>
              <div className={`text-3xl font-bold font-mono ${cfg.color}`}>{counts[status]}</div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-1 bg-black/30 rounded p-1 w-fit">
        {([["all", ""], ["open", "open"], ["assigned", "assigned"], ["resolved", "resolved"]] as const).map(([label, val]) => (
          <button key={val} onClick={() => setTab(val)} className={`px-3 py-1 text-xs font-mono rounded capitalize transition-all ${tab === val ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{label}</button>
        ))}
      </div>

      <AnimatePresence>
        {showCreate && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="glass-panel rounded-lg p-4 border border-primary/20">
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-sm font-semibold">New Ticket</span>
              <button onClick={() => setShowCreate(false)}><X className="w-4 h-4 text-muted-foreground hover:text-foreground" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-xs font-mono text-muted-foreground block mb-1">Title</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm font-mono" placeholder="Ticket title..." />
              </div>
              <div className="col-span-2">
                <label className="text-xs font-mono text-muted-foreground block mb-1">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm font-mono resize-none h-20" placeholder="Describe the issue..." />
              </div>
              <div>
                <label className="text-xs font-mono text-muted-foreground block mb-1">Priority</label>
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm font-mono">
                  {["P1", "P2", "P3", "P4"].map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-mono text-muted-foreground block mb-1">Assignee (optional)</label>
                <input value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm font-mono" placeholder="sre-alice" />
              </div>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button onClick={() => setShowCreate(false)} className="px-4 py-2 text-xs font-mono border border-white/10 rounded hover:bg-white/5">Cancel</button>
              <button onClick={handleCreate} disabled={!form.title || !form.description || createMut.isPending} className="px-4 py-2 text-xs font-mono bg-primary text-primary-foreground rounded hover:opacity-90 disabled:opacity-40">
                {createMut.isPending ? "Creating..." : "Create Ticket"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading ? (
        <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="glass-panel h-20 rounded-lg animate-pulse" />)}</div>
      ) : (
        <div className="space-y-2">
          {(tickets ?? []).map((ticket, i) => {
            const cfg = STATUS_CONFIG[ticket.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.open;
            return (
              <motion.div key={ticket.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="glass-panel rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <Ticket className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs text-muted-foreground">{ticket.ticketId}</span>
                        <span className={`text-xs font-mono font-bold ${PRIORITY_COLOR[ticket.priority] ?? "text-muted-foreground"}`}>{ticket.priority}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${cfg.bg} ${cfg.color}`}>{ticket.status}</span>
                      </div>
                      <p className="text-sm font-medium mb-1">{ticket.title}</p>
                      <p className="text-xs font-mono text-muted-foreground">{ticket.description}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs font-mono text-muted-foreground/60">
                        {ticket.assignee && <span>Assigned to: <span className="text-muted-foreground">{ticket.assignee}</span></span>}
                        <span>{new Date(ticket.createdAt).toLocaleString()}</span>
                        {ticket.relatedIncidentId && <span>Related: <span className="text-primary">{ticket.relatedIncidentId}</span></span>}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
          {(tickets ?? []).length === 0 && <div className="text-center py-12 text-muted-foreground font-mono glass-panel rounded-lg">No tickets found</div>}
        </div>
      )}
    </div>
  );
}
