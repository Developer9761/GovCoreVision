import { useListJobs } from "@workspace/api-client-react";
import { Link } from "wouter";
import { ListOrdered, Clock, CheckCircle2, XCircle, ChevronRight, MapPin, Film } from "lucide-react";

function statusBadge(status: string) {
  if (status === "completed") return <span className="status-completed">Completed</span>;
  if (status === "processing") return <span className="status-processing">Processing</span>;
  return <span className="badge-violation badge-no-helmet">Failed</span>;
}

function statusIcon(status: string) {
  if (status === "completed") return <CheckCircle2 className="w-5 h-5 text-green-500" />;
  if (status === "processing") return <Clock className="w-5 h-5 text-blue-500 animate-spin" style={{ animationDuration: "3s" }} />;
  return <XCircle className="w-5 h-5 text-red-500" />;
}

export default function JobQueue() {
  const { data: jobs = [], isLoading } = useListJobs();

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <ListOrdered className="w-6 h-6 text-primary" />
          Job Queue
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Track and manage all video analysis jobs</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-48 text-muted-foreground">Loading jobs...</div>
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-xl border border-border shadow-sm p-12 text-center">
          <Film className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No jobs yet</p>
          <p className="text-sm text-muted-foreground/60 mt-1">Upload a video from Detection Upload to get started</p>
          <Link href="/">
            <span className="inline-block btn-primary mt-4">Upload Video</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <Link key={job.id} href={`/jobs/${job.id}`}>
              <div className="bg-white rounded-xl border border-border shadow-sm hover:border-primary/40 hover:shadow-md transition-all cursor-pointer p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {statusIcon(job.status)}
                    <div>
                      <div className="flex items-center gap-3">
                        <p className="text-sm font-semibold text-foreground">{job.videoName}</p>
                        {statusBadge(job.status)}
                      </div>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="w-3 h-3" /> {job.location}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(job.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    {job.status === "completed" && (
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <p className="text-lg font-bold text-red-600">{job.violationsCount ?? 0}</p>
                          <p className="text-[10px] text-muted-foreground uppercase">Violations</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-amber-600">{job.platesFound ?? 0}</p>
                          <p className="text-[10px] text-muted-foreground uppercase">Plates</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-foreground">{job.vehiclesDetected ?? 0}</p>
                          <p className="text-[10px] text-muted-foreground uppercase">Vehicles</p>
                        </div>
                      </div>
                    )}
                    <ChevronRight className="w-4 h-4 text-muted-foreground/40" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
