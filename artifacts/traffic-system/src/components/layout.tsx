import { Link, useLocation } from "wouter";
import { Camera, ListOrdered, FileText, Shield } from "lucide-react";

const navItems = [
  { href: "/", label: "Detection Upload", icon: Camera },
  { href: "/jobs", label: "Job Queue", icon: ListOrdered },
  { href: "/challans", label: "E-Challan", icon: FileText },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  function isActive(href: string) {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <aside className="w-64 flex-shrink-0 bg-white border-r border-border flex flex-col shadow-sm">
        <div className="px-5 py-5 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary rounded-lg p-2">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-foreground leading-tight">GovCore Vision</h1>
              <p className="text-[10px] text-muted-foreground leading-tight">Traffic Portal</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-green-600 font-medium">AI Engine: ONLINE</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest px-3 mb-2">Navigation</p>
          <ul className="space-y-0.5">
            {navItems.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link href={href}>
                  <span className={`nav-item ${isActive(href) ? "nav-active font-semibold !text-white" : ""}`}>
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    {label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="px-5 py-4 border-t border-border">
          <p className="text-[10px] text-muted-foreground">Version 2.1.0 • Secure</p>
          <p className="text-[10px] text-muted-foreground/60 mt-0.5">© 2026 GovCore Systems</p>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
