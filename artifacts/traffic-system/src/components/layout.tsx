import { Link, useLocation } from "wouter";
import { Camera, ListOrdered, FileText, MessageSquare, QrCode, Settings, Shield, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";

const navItems = [
  { href: "/", label: "Detection Upload", icon: Camera },
  { href: "/jobs", label: "Job Queue", icon: ListOrdered },
  { href: "/challans", label: "E-Challan", icon: FileText },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/pay-challan", label: "Owner Payment", icon: QrCode },
  { href: "/settings", label: "App Settings", icon: Settings },
];

function DateTime() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="text-right leading-tight">
      <p className="text-xs text-muted-foreground font-medium">
        {now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
      </p>
      <p className="text-xs text-muted-foreground/70 font-mono">
        {now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
      </p>
    </div>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  }

  const activeLabel = navItems.find((n) => isActive(n.href))?.label ?? "Dashboard";

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 sm:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed sm:relative inset-y-0 left-0 z-50 w-64 flex-shrink-0 bg-card border-r border-border flex flex-col shadow-sm
        transition-transform duration-300
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full sm:translate-x-0"}
      `}>
        {/* Logo */}
        <div className="px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary rounded-lg p-2 flex-shrink-0">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-bold text-foreground leading-tight truncate">GovCore Vision</h1>
              <p className="text-[10px] text-muted-foreground leading-tight">Traffic Portal</p>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="sm:hidden ml-auto text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-green-600 font-medium">AI Engine: ONLINE</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-3 overflow-y-auto">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest px-3 mb-2">Navigation</p>
          <ul className="space-y-0.5">
            {navItems.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link href={href} onClick={() => setSidebarOpen(false)}>
                  <span className={`nav-item ${isActive(href) ? "nav-active font-semibold !text-white" : ""}`}>
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{label}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border">
          <p className="text-[10px] text-muted-foreground">v2.1.0 · Secure</p>
          <p className="text-[10px] text-muted-foreground/60">© 2026 GovCore Systems</p>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-2 border-b border-border bg-card flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="sm:hidden text-muted-foreground hover:text-foreground"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-xs font-medium text-muted-foreground hidden sm:block">{activeLabel}</p>
          </div>
          <DateTime />
        </div>

        {/* Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
