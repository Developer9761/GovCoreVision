import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/theme-context";
import Layout from "@/components/layout";
import DetectionUpload from "@/pages/detection-upload";
import JobQueue from "@/pages/job-queue";
import JobDetail from "@/pages/job-detail";
import EChallans from "@/pages/echallans";
import Messages from "@/pages/messages";
import OwnerPayment from "@/pages/owner-payment";
import Settings from "@/pages/settings";
import Pay from "@/pages/pay";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={DetectionUpload} />
        <Route path="/jobs" component={JobQueue} />
        <Route path="/jobs/:id" component={JobDetail} />
        <Route path="/challans" component={EChallans} />
        <Route path="/messages" component={Messages} />
        <Route path="/pay-challan" component={OwnerPayment} />
        <Route path="/settings" component={Settings} />
        <Route path="/pay/:id" component={Pay} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
