import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import NotFound from "@/pages/not-found";

// Pages
import Dashboard from "@/pages/Dashboard";
import Services from "@/pages/Services";
import Incidents from "@/pages/Incidents";
import IncidentDetail from "@/pages/IncidentDetail";
import Alerts from "@/pages/Alerts";
import Logs from "@/pages/Logs";
import Kubernetes from "@/pages/Kubernetes";
import Deployments from "@/pages/Deployments";
import DigitalTwin from "@/pages/DigitalTwin";
import Forecasting from "@/pages/Forecasting";
import Executive from "@/pages/Executive";
import ServiceNow from "@/pages/ServiceNow";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/services" component={Services} />
        <Route path="/incidents" component={Incidents} />
        <Route path="/incidents/:id" component={IncidentDetail} />
        <Route path="/alerts" component={Alerts} />
        <Route path="/logs" component={Logs} />
        <Route path="/kubernetes" component={Kubernetes} />
        <Route path="/deployments" component={Deployments} />
        <Route path="/digital-twin" component={DigitalTwin} />
        <Route path="/forecasting" component={Forecasting} />
        <Route path="/executive" component={Executive} />
        <Route path="/servicenow" component={ServiceNow} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  useEffect(() => {
    // Force dark mode
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
