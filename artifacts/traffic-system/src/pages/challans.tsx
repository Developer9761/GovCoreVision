import { useState } from "react";
import { useListChallans, getListChallansQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Eye, QrCode } from "lucide-react";

export default function Challans() {
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: challans, isLoading } = useListChallans(
    { status: statusFilter as any },
    { query: { queryKey: getListChallansQueryKey({ status: statusFilter as any }) } }
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">E-Challans</h1>
        <p className="text-sm text-muted-foreground mt-1">Generated electronic challans</p>
      </div>

      <div className="flex gap-3">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50">
          <option value="all">All Status</option>
          <option value="unpaid">Unpaid</option>
          <option value="paid">Paid</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {challans?.map((c) => (
          <div key={c.id} className="glass-card rounded-xl p-5 space-y-3 hover:shadow-[0_0_30px_rgba(0,255,255,0.1)] transition-all duration-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-primary">{c.challanNumber}</span>
              <span className={`text-xs px-2 py-1 rounded-full ${c.status === "unpaid" ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-green-500/10 text-green-400 border border-green-500/20"}`}>
                {c.status}
              </span>
            </div>
            <div>
              <p className="text-sm font-mono text-foreground">{c.vehicleNumber}</p>
              <p className="text-xs text-muted-foreground">{c.ownerName}</p>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{c.violationType.replace(/_/g, " ")}</span>
              <span className="text-lg font-bold text-foreground">Rs. {c.fineAmount}</span>
            </div>
            <div className="text-xs text-muted-foreground">
              Due: {new Date(c.dueDate).toLocaleDateString()}
            </div>
            <div className="flex gap-2 pt-2">
              <Link href={`/challans/${c.id}`}>
                <span className="glass-button px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 cursor-pointer">
                  <Eye className="w-3 h-3" /> View
                </span>
              </Link>
              {c.status === "unpaid" && (
                <Link href={`/pay/${c.id}`}>
                  <span className="bg-primary text-primary-foreground px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 cursor-pointer hover:bg-primary/90 transition-colors">
                    <QrCode className="w-3 h-3" /> Pay Now
                  </span>
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {isLoading && <div className="text-center py-8 text-muted-foreground text-sm">Loading...</div>}
      {!isLoading && (!challans || challans.length === 0) && (
        <div className="text-center py-8 text-muted-foreground text-sm">No challans found</div>
      )}
    </div>
  );
}
