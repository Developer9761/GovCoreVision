import { useState } from "react";
import { useParams, Link } from "wouter";
import {
  useGetJob,
  useCompleteJob,
  useCreateChallan,
  getGetJobQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Cpu, MapPin, CheckCircle2, AlertTriangle, X, FileText } from "lucide-react";
import type { Violation } from "@workspace/api-client-react";

const VIOLATION_LABELS: Record<string, string> = {
  no_helmet: "No Helmet",
  triple_riding: "Triple Riding",
  red_light: "Red Light",
  overspeeding: "Overspeeding",
  wrong_lane: "Wrong Lane",
};

const FINE_MAP: Record<string, number> = {
  no_helmet: 1000,
  triple_riding: 1000,
  red_light: 2000,
  overspeeding: 2500,
  wrong_lane: 500,
};

function ViolationBadge({ type }: { type: string }) {
  const cls: Record<string, string> = {
    no_helmet: "badge-no-helmet",
    triple_riding: "badge-triple-riding",
    red_light: "badge-red-light",
    overspeeding: "badge-overspeeding",
    wrong_lane: "badge-wrong-lane",
  };
  return <span className={`badge-violation ${cls[type] || "badge-no-helmet"}`}>{VIOLATION_LABELS[type] || type}</span>;
}

interface ChallanModal {
  open: boolean;
  violation: Violation | null;
}

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const jobId = parseInt(id || "0");
  const queryClient = useQueryClient();
  const [modal, setModal] = useState<ChallanModal>({ open: false, violation: null });
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [officer, setOfficer] = useState("AI Detection System");
  const [challanSuccess, setChallanSuccess] = useState<number | null>(null);

  const { data, isLoading, refetch } = useGetJob(jobId, { query: { enabled: !!jobId } });

  const completeJob = useCompleteJob({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetJobQueryKey(jobId) });
        refetch();
      },
    },
  });

  const createChallan = useCreateChallan({
    mutation: {
      onSuccess: (challan) => {
        setChallanSuccess(challan.id);
        setModal({ open: false, violation: null });
        queryClient.invalidateQueries({ queryKey: getGetJobQueryKey(jobId) });
        refetch();
        setTimeout(() => setChallanSuccess(null), 5000);
      },
    },
  });

  const openModal = (v: Violation) => {
    setModal({ open: true, violation: v });
    setOwnerName(""); setOwnerPhone(""); setOfficer("AI Detection System");
    setChallanSuccess(null);
  };

  const submitChallan = () => {
    if (!modal.violation) return;
    createChallan.mutate({
      data: {
        violationId: modal.violation.id,
        vehicleNumber: modal.violation.vehicleNumber,
        ownerName, ownerPhone,
        violationType: modal.violation.violationType,
        fineAmount: FINE_MAP[modal.violation.violationType] || modal.violation.fineAmount,
        location: modal.violation.location,
        officer,
      },
    });
  };

  if (isLoading) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;
  if (!data) return <div className="flex items-center justify-center h-64 text-muted-foreground">Job not found</div>;

  const { job, violations = [] } = data;
  const isProcessing = job.status === "processing";

  return (
    <div className="page-padding">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Link href="/jobs">
          <span className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground cursor-pointer">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back to Queue</span>
          </span>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-2xl font-bold text-foreground truncate">{job.videoName}</h1>
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 flex-shrink-0" /><span className="truncate">{job.location}</span></span>
            <span className="hidden sm:block">{new Date(job.createdAt).toLocaleString()}</span>
          </div>
        </div>
        {isProcessing && (
          <button onClick={() => completeJob.mutate({ id: jobId })} disabled={completeJob.isPending}
            className="btn-primary flex items-center gap-2 whitespace-nowrap flex-shrink-0">
            <Cpu className="w-4 h-4" />
            {completeJob.isPending ? "Analyzing..." : "Run AI Analysis"}
          </button>
        )}
        {job.status === "completed" && (
          <span className="status-completed flex items-center gap-1 self-start flex-shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" /> Analysis Complete
          </span>
        )}
      </div>

      {/* Stats */}
      {job.status === "completed" && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          {[
            { label: "Violations", value: job.violationsCount ?? 0, color: "stat-card-red", textColor: "text-red-600" },
            { label: "Plates Found", value: job.platesFound ?? 0, color: "stat-card-orange", textColor: "text-amber-600" },
            { label: "Frames", value: (job.totalFramesProcessed ?? 0).toLocaleString(), color: "stat-card-blue", textColor: "text-blue-600" },
            { label: "Vehicles", value: job.vehiclesDetected ?? 0, color: "stat-card-green", textColor: "text-green-600" },
          ].map(({ label, value, color, textColor }) => (
            <div key={label} className={`stat-card ${color}`}>
              <p className="text-xs text-muted-foreground font-medium">{label}</p>
              <p className={`text-2xl sm:text-3xl font-bold ${textColor} mt-1`}>{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Processing state */}
      {isProcessing && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 sm:p-8 text-center">
          <Cpu className="w-10 h-10 text-blue-400 mx-auto mb-3 animate-pulse" />
          <p className="font-semibold text-blue-800">Video queued for analysis</p>
          <p className="text-sm text-blue-600 mt-1">Click "Run AI Analysis" to process and detect violations</p>
        </div>
      )}

      {/* Violations */}
      {job.status === "completed" && (
        <div className="bg-card rounded-xl border border-border shadow-sm">
          <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              Violation Log
            </h2>
            <span className="text-xs text-muted-foreground">{violations.length} detected</span>
          </div>

          {violations.length === 0 ? (
            <div className="p-12 text-center">
              <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-3" />
              <p className="text-muted-foreground font-medium">No violations detected</p>
              <p className="text-xs text-muted-foreground/60 mt-1">This video footage appears clean</p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full data-table">
                  <thead>
                    <tr>
                      <th>Frame #</th>
                      <th>Violation Type</th>
                      <th>Number Plate</th>
                      <th>Vehicle</th>
                      <th>Confidence</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {violations.map((v) => (
                      <tr key={v.id}>
                        <td className="font-mono text-xs text-muted-foreground">#{String(v.frameNumber ?? 0).padStart(4, "0")}</td>
                        <td><ViolationBadge type={v.violationType} /></td>
                        <td><span className="plate-badge">{v.vehicleNumber}</span></td>
                        <td className="capitalize text-sm">{v.vehicleType}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-14 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className="h-full rounded-full bg-primary" style={{ width: `${((v.confidence ?? 0.85) * 100).toFixed(0)}%` }} />
                            </div>
                            <span className="text-xs text-muted-foreground">{((v.confidence ?? 0.85) * 100).toFixed(1)}%</span>
                          </div>
                        </td>
                        <td>
                          {v.challanIssued ? <span className="status-paid">Issued</span> : <span className="status-pending">Pending</span>}
                        </td>
                        <td>
                          {v.challanIssued ? (
                            <span className="text-xs text-muted-foreground">—</span>
                          ) : (
                            <button onClick={() => openModal(v)} className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1">
                              <FileText className="w-3 h-3" /> Challan
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-border/50">
                {violations.map((v) => (
                  <div key={v.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <ViolationBadge type={v.violationType} />
                      <span className="plate-badge">{v.vehicleNumber}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Frame #{String(v.frameNumber ?? 0).padStart(4, "0")} · {v.vehicleType}</span>
                      <span>{((v.confidence ?? 0.85) * 100).toFixed(1)}% conf.</span>
                    </div>
                    <div className="flex items-center justify-between">
                      {v.challanIssued ? <span className="status-paid">Challan Issued</span> : <span className="status-pending">Pending</span>}
                      {!v.challanIssued && (
                        <button onClick={() => openModal(v)} className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1">
                          <FileText className="w-3 h-3" /> Challan
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Success Banner */}
      {challanSuccess && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 bg-green-600 text-white px-4 sm:px-5 py-3 rounded-xl shadow-lg flex items-center gap-2 z-50">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm font-medium">E-Challan issued!</span>
          <Link href="/challans"><span className="text-xs underline cursor-pointer ml-1">View →</span></Link>
        </div>
      )}

      {/* Issue Challan Modal */}
      {modal.open && modal.violation && (
        <div className="modal-overlay" onClick={() => setModal({ open: false, violation: null })}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                Issue E-Challan
              </h2>
              <button onClick={() => setModal({ open: false, violation: null })} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Vehicle Number</label>
                  <div className="plate-badge block text-center py-2 font-bold text-sm">{modal.violation.vehicleNumber}</div>
                </div>
                <div>
                  <label className="input-label">Fine Amount</label>
                  <div className="input-field bg-muted text-green-700 font-bold text-center">
                    ₹{FINE_MAP[modal.violation.violationType] || modal.violation.fineAmount}
                  </div>
                </div>
              </div>

              <div>
                <label className="input-label">Violation Type</label>
                <div className="input-field bg-muted"><ViolationBadge type={modal.violation.violationType} /></div>
              </div>

              <div>
                <label className="input-label">Location</label>
                <input type="text" value={modal.violation.location} readOnly className="input-field bg-muted text-muted-foreground" />
              </div>

              <div>
                <label className="input-label">Owner Mobile *</label>
                <input type="tel" placeholder="e.g. 9876543210" value={ownerPhone} onChange={(e) => setOwnerPhone(e.target.value)} className="input-field" />
              </div>

              <div>
                <label className="input-label">Owner Name (optional)</label>
                <input type="text" placeholder="Vehicle owner name" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} className="input-field" />
              </div>

              <div>
                <label className="input-label">Issuing Officer</label>
                <input type="text" value={officer} onChange={(e) => setOfficer(e.target.value)} className="input-field" />
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setModal({ open: false, violation: null })} className="flex-1 btn-ghost">Cancel</button>
                <button onClick={submitChallan} disabled={createChallan.isPending} className="flex-1 btn-primary">
                  {createChallan.isPending ? "Issuing..." : "Issue E-Challan"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
