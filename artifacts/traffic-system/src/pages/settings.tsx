import { useTheme, type AppTheme } from "@/contexts/theme-context";
import { Palette, Monitor, Sun, Zap, Layers } from "lucide-react";

const THEMES: { id: AppTheme; label: string; desc: string; icon: React.ReactNode; preview: string }[] = [
  {
    id: "light",
    label: "Light",
    desc: "Clean white theme — professional and minimal",
    icon: <Sun className="w-5 h-5" />,
    preview: "bg-white border-gray-200 text-gray-800",
  },
  {
    id: "dark",
    label: "Dark",
    desc: "Dark mode — easy on the eyes",
    icon: <Monitor className="w-5 h-5" />,
    preview: "bg-gray-900 border-gray-700 text-gray-100",
  },
  {
    id: "neon",
    label: "Neon",
    desc: "Cyberpunk neon glow — vibrant and futuristic",
    icon: <Zap className="w-5 h-5" />,
    preview: "bg-black border-cyan-500 text-cyan-300",
  },
  {
    id: "glass",
    label: "Glassmorphic",
    desc: "Frosted glass effect — modern and elegant",
    icon: <Layers className="w-5 h-5" />,
    preview: "bg-blue-500/20 border-white/30 text-white",
  },
];

export default function Settings() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="p-4 sm:p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Palette className="w-6 h-6 text-primary" />
          App Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Customize the look and feel of GovCore Vision Portal</p>
      </div>

      {/* Theme section */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-6">
        <h2 className="text-sm font-semibold text-foreground mb-1">UI Theme</h2>
        <p className="text-xs text-muted-foreground mb-4">Select a visual style for the portal</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={`relative text-left p-4 rounded-xl border-2 transition-all ${
                theme === t.id
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border hover:border-primary/40"
              }`}
            >
              {theme === t.id && (
                <span className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full bg-primary" />
              )}

              {/* Mini preview */}
              <div className={`w-full h-10 rounded-lg border-2 mb-3 flex items-center px-3 gap-2 ${t.preview}`}>
                <div className="w-2 h-2 rounded-full bg-current opacity-60" />
                <div className="flex-1 h-1.5 rounded-full bg-current opacity-30" />
                <div className="w-6 h-3 rounded bg-current opacity-50" />
              </div>

              <div className="flex items-center gap-2 mb-1">
                <span className={`${theme === t.id ? "text-primary" : "text-muted-foreground"}`}>
                  {t.icon}
                </span>
                <span className="text-sm font-semibold text-foreground">{t.label}</span>
              </div>
              <p className="text-xs text-muted-foreground">{t.desc}</p>
            </button>
          ))}
        </div>

        <div className="mt-4 p-3 bg-muted/40 rounded-lg">
          <p className="text-xs text-muted-foreground">
            <strong>Current:</strong> {THEMES.find((t) => t.id === theme)?.label} theme. Your preference is saved automatically.
          </p>
        </div>
      </div>

      {/* Info */}
      <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-xs text-blue-700 font-medium">About GovCore Vision Portal v2.1.0</p>
        <p className="text-xs text-blue-600 mt-1">AI-powered traffic violation detection & e-challan management system. All data is encrypted and securely stored.</p>
      </div>
    </div>
  );
}
