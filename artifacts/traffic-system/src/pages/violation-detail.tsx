import { useGetViolation, useCreateChallan, getListChallansQueryKey } from "@workspace/api-client-react";
import { useParams, Link, useLocation } from "wouter";
import { ArrowLeft, FileText, MapPin, Phone, User, Car } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const violationTypeLabels: Record<string, string> = {
  no_helmet: "No Helmet",
  triple_riding: "Triple Riding",
  red_light: "Red Light",
};

export default function ViolationDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const violationId = parseInt(id || "0");

  const { data: violation, isLoading } = useGetViolation(violationId, {
    query: { enabled: !!violationId },
  });

  const createChallan = useCreateChallan({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: getListChallansQueryKey() });
        navigate(`/challans/${data.id}`);
      },
    },
  });

  if (isLoading) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;
  }

  if (!violation) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">Violation not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/violations">
          <span className="glass-button p-2 rounded-lg cursor-pointer inline-flex">
            <ArrowLeft className="w-4 h-4" />
          </span>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Violation #{violation.id}</h1>
          <p className="text-sm text-muted-foreground mt-1">Recorded on {new Date(violation.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground">Vehicle Information</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Car className="w-4 h-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Vehicle Number</p>
                <p className="text-sm font-mono">{violation.vehicleNumber}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Car className="w-4 h-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Vehicle Type</p>
                <p className="text-sm capitalize">{violation.vehicleType}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Location</p>
                <p className="text-sm">{violation.location}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground">Owner Details</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <User className="w-4 h-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Name</p>
                <p className="text-sm">{violation.ownerName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="text-sm font-mono">{violation.ownerPhone}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground">Violation Details</h2>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground">Type</p>
              <span className="text-xs px-3 py-1.5 rounded-full bg-destructive/10 text-red-400 border border-red-500/20 inline-block mt-1">
                {violationTypeLabels[violation.violationType] || violation.violationType}
              </span>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Fine Amount</p>
              <p className="text-xl font-bold text-foreground mt-1">Rs. {violation.fineAmount}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Status</p>
              <span className={`text-xs px-3 py-1.5 rounded-full inline-block mt-1 ${violation.status === "pending" ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20" : "bg-green-500/10 text-green-400 border border-green-500/20"}`}>
                {violation.status}
              </span>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground">Actions</h2>
          <div className="space-y-3">
            <button
              onClick={() => createChallan.mutate({ data: { violationId: violation.id } })}
              disabled={createChallan.isPending}
              className="w-full bg-primary text-primary-foreground px-4 py-3 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" />
              {createChallan.isPending ? "Generating..." : "Generate E-Challan"}
            </button>
            <Link href={`/messages?violationId=${violation.id}&phone=${violation.ownerPhone}`}>
              <span className="w-full glass-button px-4 py-3 rounded-lg text-sm flex items-center justify-center gap-2 cursor-pointer block">
                <Phone className="w-4 h-4" />
                Send Message to Owner
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
