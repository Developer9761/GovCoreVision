import { useState } from "react";
import { useListViolations, useCreateViolation, getListViolationsQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Plus, Search, Eye } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const violationTypeLabels: Record<string, string> = {
  no_helmet: "No Helmet",
  triple_riding: "Triple Riding",
  red_light: "Red Light",
};

export default function Violations() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const queryClient = useQueryClient();

  const { data: violations, isLoading } = useListViolations(
    { status: statusFilter as any, type: typeFilter as any },
    { query: { queryKey: getListViolationsQueryKey({ status: statusFilter as any, type: typeFilter as any }) } }
  );

  const createMutation = useCreateViolation({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListViolationsQueryKey() });
        setShowCreateForm(false);
      },
    },
  });

  const [form, setForm] = useState({
    vehicleNumber: "",
    vehicleType: "bike" as "bike" | "car" | "truck",
    violationType: "no_helmet" as "no_helmet" | "triple_riding" | "red_light",
    location: "",
    ownerName: "",
    ownerPhone: "",
    fineAmount: 500,
  });

  const handleCreate = () => {
    createMutation.mutate({ data: form });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Violations</h1>
          <p className="text-sm text-muted-foreground mt-1">Detected traffic violations</p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="glass-button px-4 py-2 rounded-lg flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Violation
        </button>
      </div>

      {showCreateForm && (
        <div className="glass-card rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold tracking-wider uppercase text-foreground">Record New Violation</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Vehicle Number</label>
              <input value={form.vehicleNumber} onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} className="w-full bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50" placeholder="MH-12-AB-1234" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Vehicle Type</label>
              <select value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value as any })} className="w-full bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50">
                <option value="bike">Bike</option>
                <option value="car">Car</option>
                <option value="truck">Truck</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Violation Type</label>
              <select value={form.violationType} onChange={(e) => setForm({ ...form, violationType: e.target.value as any })} className="w-full bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50">
                <option value="no_helmet">No Helmet</option>
                <option value="triple_riding">Triple Riding</option>
                <option value="red_light">Red Light</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Location</label>
              <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50" placeholder="MG Road, Pune" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Owner Name</label>
              <input value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} className="w-full bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50" placeholder="Rajesh Kumar" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Owner Phone</label>
              <input value={form.ownerPhone} onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })} className="w-full bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50" placeholder="+919876543210" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Fine Amount (Rs.)</label>
              <input type="number" value={form.fineAmount} onChange={(e) => setForm({ ...form, fineAmount: Number(e.target.value) })} className="w-full bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50" />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleCreate} className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
              Create Violation
            </button>
            <button onClick={() => setShowCreateForm(false)} className="glass-button px-4 py-2 rounded-lg text-sm">
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50">
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="resolved">Resolved</option>
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50">
          <option value="all">All Types</option>
          <option value="no_helmet">No Helmet</option>
          <option value="triple_riding">Triple Riding</option>
          <option value="red_light">Red Light</option>
        </select>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border/30 bg-background/30">
              <th className="text-left py-3 px-4 text-xs text-muted-foreground tracking-wider">ID</th>
              <th className="text-left py-3 px-4 text-xs text-muted-foreground tracking-wider">VEHICLE</th>
              <th className="text-left py-3 px-4 text-xs text-muted-foreground tracking-wider">OWNER</th>
              <th className="text-left py-3 px-4 text-xs text-muted-foreground tracking-wider">VIOLATION</th>
              <th className="text-left py-3 px-4 text-xs text-muted-foreground tracking-wider">LOCATION</th>
              <th className="text-left py-3 px-4 text-xs text-muted-foreground tracking-wider">FINE</th>
              <th className="text-left py-3 px-4 text-xs text-muted-foreground tracking-wider">STATUS</th>
              <th className="text-left py-3 px-4 text-xs text-muted-foreground tracking-wider">ACTION</th>
            </tr>
          </thead>
          <tbody>
            {violations?.map((v) => (
              <tr key={v.id} className="border-b border-border/10 hover:bg-white/5 transition-colors">
                <td className="py-3 px-4 text-sm font-mono text-muted-foreground">#{v.id}</td>
                <td className="py-3 px-4">
                  <p className="text-sm font-mono">{v.vehicleNumber}</p>
                  <p className="text-xs text-muted-foreground">{v.vehicleType}</p>
                </td>
                <td className="py-3 px-4">
                  <p className="text-sm">{v.ownerName}</p>
                  <p className="text-xs text-muted-foreground">{v.ownerPhone}</p>
                </td>
                <td className="py-3 px-4">
                  <span className="text-xs px-2 py-1 rounded-full bg-destructive/10 text-red-400 border border-red-500/20">
                    {violationTypeLabels[v.violationType] || v.violationType}
                  </span>
                </td>
                <td className="py-3 px-4 text-sm text-muted-foreground">{v.location}</td>
                <td className="py-3 px-4 text-sm font-mono">Rs. {v.fineAmount}</td>
                <td className="py-3 px-4">
                  <span className={`text-xs px-2 py-1 rounded-full ${v.status === "pending" ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20" : "bg-green-500/10 text-green-400 border border-green-500/20"}`}>
                    {v.status}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <Link href={`/violations/${v.id}`}>
                    <span className="text-primary hover:text-primary/80 cursor-pointer"><Eye className="w-4 h-4" /></span>
                  </Link>
                </td>
              </tr>
            ))}
            {isLoading && (
              <tr><td colSpan={8} className="py-8 text-center text-muted-foreground text-sm">Loading...</td></tr>
            )}
            {!isLoading && (!violations || violations.length === 0) && (
              <tr><td colSpan={8} className="py-8 text-center text-muted-foreground text-sm">No violations found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
