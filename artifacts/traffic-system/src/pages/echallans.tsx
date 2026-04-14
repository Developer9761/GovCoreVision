import { useState } from "react";
import { Link } from "wouter";
import {
  useListChallans,
  useSendChallanSms,
  getListChallansQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { FileText, Send, QrCode, CheckCircle2, MessageSquare } from "lucide-react";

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

  return (
    <div className="page-padding">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
            <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
            E-Challan Records
          </h1>
          <p className="text-sm text-muted-foreground mt-1">All issued electronic challans</p>
        </div>
        <div className="flex gap-1 bg-muted p-1 rounded-lg self-start">
          {(["all", "pending", "paid"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 sm:px-4 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors capitalize ${
                filter === f ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-48 text-muted-foreground">Loading...</div>
      ) : challans.length === 0 ? (
        <div className="bg-card rounded-xl border border-border shadow-sm p-12 text-center">
          <FileText className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No challans yet</p>
          <p className="text-sm text-muted-foreground/60 mt-1">Issue challans from the Job Queue's Analysis Report</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-card rounded-xl border border-border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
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
                  {challans.map((c) => (
                    <tr key={c.id}>
                      <td><span className="font-mono text-xs text-primary font-semibold">{c.challanNumber}</span></td>
                      <td><span className="plate-badge">{c.vehicleNumber}</span></td>
                      <td className="text-sm text-muted-foreground">{c.ownerPhone || "—"}</td>
                      <td><span className="text-xs font-medium">{VIOLATION_LABELS[c.violationType] || c.violationType}</span></td>
                      <td className="text-sm font-bold text-green-700">₹{c.fineAmount.toLocaleString()}</td>
                      <td className="text-xs text-muted-foreground max-w-[130px] truncate">{c.location}</td>
                      <td className="text-xs text-muted-foreground whitespace-nowrap">{new Date(c.createdAt).toLocaleDateString()}</td>
                      <td>
                        {c.status === "paid" ? <span className="status-paid">Paid</span> : <span className="status-pending">Pending</span>}
                      </td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          {c.status !== "paid" && (
                            <button
                              onClick={() => sendSms.mutate({ id: c.id })}
                              disabled={!!c.smsSent || smsSentIds.has(c.id)}
                              className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg border transition-colors ${
                                c.smsSent || smsSentIds.has(c.id)
                                  ? "border-green-200 bg-green-50 text-green-700"
                                  : "border-primary/30 text-primary hover:bg-primary/5"
                              }`}
                              title="Send SMS"
                            >
                              {c.smsSent || smsSentIds.has(c.id)
                                ? <><CheckCircle2 className="w-3 h-3" /> Sent</>
                                : <><Send className="w-3 h-3" /> SMS</>
                              }
                            </button>
                          )}
                          <Link href={`/messages?v=${c.violationId}`}>
                            <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg border border-border text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors cursor-pointer" title="Message">
                              <MessageSquare className="w-3 h-3" />
                            </span>
                          </Link>
                          {c.status !== "paid" && (
                            <Link href={`/pay/${c.id}`}>
                              <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg border border-border text-muted-foreground hover:bg-muted transition-colors cursor-pointer" title="Pay">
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
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {challans.map((c) => (
              <div key={c.id} className="bg-card rounded-xl border border-border shadow-sm p-4">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="plate-badge">{c.vehicleNumber}</span>
                    <p className="text-[10px] text-primary font-mono mt-1">{c.challanNumber}</p>
                  </div>
                  <div className="text-right">
                    {c.status === "paid" ? <span className="status-paid">Paid</span> : <span className="status-pending">Pending</span>}
                    <p className="text-sm font-bold text-green-700 mt-1">₹{c.fineAmount.toLocaleString()}</p>
                  </div>
                </div>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <p><span className="font-medium text-foreground">Violation:</span> {VIOLATION_LABELS[c.violationType] || c.violationType}</p>
                  <p><span className="font-medium text-foreground">Phone:</span> {c.ownerPhone || "—"}</p>
                  <p><span className="font-medium text-foreground">Location:</span> <span className="truncate">{c.location}</span></p>
                  <p><span className="font-medium text-foreground">Date:</span> {new Date(c.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border/50">
                  {c.status !== "paid" && (
                    <button
                      onClick={() => sendSms.mutate({ id: c.id })}
                      disabled={!!c.smsSent || smsSentIds.has(c.id)}
                      className={`flex-1 flex items-center justify-center gap-1 text-xs py-2 rounded-lg border transition-colors ${
                        c.smsSent || smsSentIds.has(c.id)
                          ? "border-green-200 bg-green-50 text-green-700"
                          : "border-primary/30 text-primary hover:bg-primary/5"
                      }`}
                    >
                      {c.smsSent || smsSentIds.has(c.id) ? <><CheckCircle2 className="w-3 h-3" />Sent</> : <><Send className="w-3 h-3" />SMS</>}
                    </button>
                  )}
                  <Link href={`/messages?v=${c.violationId}`} className="flex-1">
                    <span className="flex items-center justify-center gap-1 text-xs py-2 rounded-lg border border-border text-muted-foreground hover:border-primary/40 hover:text-primary cursor-pointer transition-colors">
                      <MessageSquare className="w-3 h-3" /> Message
                    </span>
                  </Link>
                  {c.status !== "paid" && (
                    <Link href={`/pay/${c.id}`} className="flex-1">
                      <span className="flex items-center justify-center gap-1 text-xs py-2 rounded-lg border border-border text-muted-foreground hover:bg-muted cursor-pointer transition-colors">
                        <QrCode className="w-3 h-3" /> Pay
                      </span>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
