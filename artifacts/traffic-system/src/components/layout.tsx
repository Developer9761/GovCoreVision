import { Link, useLocation } from "wouter";
import { LayoutDashboard, AlertTriangle, FileText, CreditCard, MessageSquare, Video, Shield } from "lucide-react";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/violations", label: "Violations", icon: AlertTriangle },
  { path: "/challans", label: "E-Challans", icon: FileText },
  { path: "/messages", label: "Messages", icon: MessageSquare },
  { path: "/process", label: "Video Processing", icon: Video },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 glass-panel border-r border-border/30 flex flex-col p-4 fixed h-full z-50">
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="w-10 h-10 rounded-lg bg-primary/20 border border-primary/50 flex items-center justify-center">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-foreground tracking-wider">TRAFFIC AI</h1>
            <p className="text-[10px] text-muted-foreground tracking-widest">E-CHALLAN SYSTEM</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
            return (
              <Link key={item.path} href={item.path}>
                <div
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "bg-primary/20 border border-primary/40 text-primary shadow-[0_0_15px_rgba(0,255,255,0.15)]"
                      : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span className="text-sm">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="glass-card rounded-lg p-3 mt-4">
          <p className="text-[10px] text-muted-foreground tracking-wider mb-1">SYSTEM STATUS</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-green-400">AI Detection Active</span>
          </div>
        </div>
      </aside>

      <main className="flex-1 ml-64 p-6 overflow-auto">
        {children}
      </main>
    </div>
  );
}
