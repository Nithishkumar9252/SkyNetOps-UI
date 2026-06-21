import { Link, useLocation } from "wouter";
import { 
  Activity, 
  Server, 
  AlertTriangle, 
  Bell, 
  FileText, 
  Box, 
  GitBranch, 
  GitMerge, 
  TrendingUp, 
  PieChart, 
  Ticket
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: Activity },
  { name: "Services", href: "/services", icon: Server },
  { name: "Incidents", href: "/incidents", icon: AlertTriangle },
  { name: "Alerts", href: "/alerts", icon: Bell },
  { name: "Logs", href: "/logs", icon: FileText },
  { name: "Kubernetes", href: "/kubernetes", icon: Box },
  { name: "Deployments", href: "/deployments", icon: GitBranch },
  { name: "Digital Twin", href: "/digital-twin", icon: GitMerge },
  { name: "Forecasting", href: "/forecasting", icon: TrendingUp },
  { name: "Executive", href: "/executive", icon: PieChart },
  { name: "ServiceNow", href: "/servicenow", icon: Ticket },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="flex flex-col w-64 bg-card border-r border-border min-h-screen">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center neon-border">
          <Activity className="w-5 h-5 text-primary" />
        </div>
        <div className="font-bold text-lg tracking-tight neon-glow text-primary">
          SKYNET<span className="text-foreground">OPS</span> AI
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navigation.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link key={item.name} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200 cursor-pointer",
                  isActive
                    ? "bg-primary/10 text-primary border border-primary/20 neon-border"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                )}
              >
                <item.icon className={cn("w-4 h-4", isActive && "text-primary")} />
                {item.name}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border mt-auto">
        <div className="bg-white/5 rounded p-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-primary font-mono">SYSTEM ONLINE</span>
          </div>
          <div className="font-mono opacity-50">v2.4.1-rc.9</div>
        </div>
      </div>
    </div>
  );
}
