import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/layout";
import Dashboard from "@/pages/dashboard";
import Violations from "@/pages/violations";
import ViolationDetail from "@/pages/violation-detail";
import Challans from "@/pages/challans";
import ChallanDetail from "@/pages/challan-detail";
import Pay from "@/pages/pay";
import Messages from "@/pages/messages";
import ProcessVideo from "@/pages/process-video";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/violations" component={Violations} />
        <Route path="/violations/:id" component={ViolationDetail} />
        <Route path="/challans" component={Challans} />
        <Route path="/challans/:id" component={ChallanDetail} />
        <Route path="/pay/:id" component={Pay} />
        <Route path="/messages" component={Messages} />
        <Route path="/process" component={ProcessVideo} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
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
