import { useState } from "react";
import { Link } from "wouter";
import {
  useListChallans,
  useSendChallanSms,
  getListChallansQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { FileText, Send, QrCode, Trash2, CheckCircle2 } from "lucide-react";
import type { Challan } from "@workspace/api-client-react";

const VIOLATION_LABELS: Record<string, string> = {
  no_helmet: "No Helmet",
  triple_riding: "Triple Riding",
  red_light: "Red Light",
  overspeeding: "Overspeeding",
  wrong_lane: "Wrong Lane",
};

export default function EChallans() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<"all" | "pending" | "paid">("all");
  const [smsSentIds, setSmsSentIds] = useState<Set<number>>(new Set());

  const { data: challans = [], isLoading } = useListChallans(
    { status: filter },
    { query: { enabled: true } }
  );

  const sendSms = useSendChallanSms({
    mutation: {
      onSuccess: (_, variables) => {
        setSmsSentIds((prev) => new Set(prev).add(variables.id));
        queryClient.invalidateQueries({ queryKey: getListChallansQueryKey() });
      },
    },
  });

  const filtered = challans;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" />
            E-Challan Records
          </h1>
          <p className="text-sm text-muted-foreground mt-1">All issued electronic challans</p>
        </div>
        <div className="flex gap-1 bg-muted p-1 rounded-lg">
          {(["all", "pending", "paid"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${
                filter === f ? "bg-white text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-48 text-muted-foreground">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-border shadow-sm p-12 text-center">
          <FileText className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No challans yet</p>
          <p className="text-sm text-muted-foreground/60 mt-1">Issue challans from the Job Queue's Analysis Report</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <table className="w-full data-table">
            <thead>
              <tr>
                <th>Challan No.</th>
                <th>Vehicle</th>
                <th>Mobile</th>
                <th>Violation</th>
                <th>Fine</th>
                <th>Location</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>
                    <span className="font-mono text-xs text-primary font-semibold">{c.challanNumber}</span>
                  </td>
                  <td>
                    <span className="plate-badge">{c.vehicleNumber}</span>
                  </td>
                  <td className="text-sm text-muted-foreground">{c.ownerPhone || "—"}</td>
                  <td>
                    <span className="text-xs text-foreground font-medium">
                      {VIOLATION_LABELS[c.violationType] || c.violationType}
                    </span>
                  </td>
                  <td className="text-sm font-bold text-green-700">₹{c.fineAmount.toLocaleString()}</td>
                  <td className="text-xs text-muted-foreground max-w-[120px] truncate">{c.location}</td>
                  <td className="text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    {c.status === "paid" ? (
                      <span className="status-paid">Paid</span>
                    ) : (
                      <span className="status-pending">Pending</span>
                    )}
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      {/* Send SMS */}
                      {c.status !== "paid" && (
                        <button
                          onClick={() => sendSms.mutate({ id: c.id })}
                          disabled={sendSms.isPending || !!c.smsSent || smsSentIds.has(c.id)}
                          className={`inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                            c.smsSent || smsSentIds.has(c.id)
                              ? "border-green-200 bg-green-50 text-green-700"
                              : "border-primary/30 text-primary hover:bg-primary/5"
                          }`}
                          title="Send SMS"
                        >
                          {c.smsSent || smsSentIds.has(c.id) ? (
                            <><CheckCircle2 className="w-3 h-3" /> Sent</>
                          ) : (
                            <><Send className="w-3 h-3" /> SMS</>
                          )}
                        </button>
                      )}
                      {/* Pay QR */}
                      {c.status !== "paid" && (
                        <Link href={`/pay/${c.id}`}>
                          <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-border text-muted-foreground hover:bg-muted transition-colors cursor-pointer" title="QR Payment">
                            <QrCode className="w-3 h-3" /> Pay
                          </span>
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
