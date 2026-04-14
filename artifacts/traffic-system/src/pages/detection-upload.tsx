import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateJob, useGetDashboardSummary } from "@workspace/api-client-react";
import { Upload, CloudUpload, MapPin, Film, CheckCircle2, Clock, FileText, TrendingUp } from "lucide-react";

const LOCATIONS = [
  "MG Road Junction, Bengaluru",
  "Connaught Place, Delhi",
  "Marine Drive Crossing, Mumbai",
  "Anna Salai, Chennai",
  "Park Street, Kolkata",
  "Banjara Hills, Hyderabad",
  "Ashram Road, Ahmedabad",
  "FC Road, Pune",
];

export default function DetectionUpload() {
  const [, navigate] = useLocation();
  const [videoName, setVideoName] = useState("");
  const [location, setLocation] = useState(LOCATIONS[0]);
  const [customLocation, setCustomLocation] = useState("");
  const [useCustom, setUseCustom] = useState(false);
  const [dragging, setDragging] = useState(false);

  const { data: summary } = useGetDashboardSummary();

  const createJob = useCreateJob({
    mutation: {
      onSuccess: (job) => {
        navigate(`/jobs/${job.id}`);
      },
    },
  });

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) setVideoName(file.name);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setVideoName(file.name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoName.trim()) return;
    const loc = useCustom ? customLocation : location;
    createJob.mutate({ data: { videoName: videoName.trim(), location: loc } });
  };

  const statCards = [
    { label: "Analyses Done", value: summary?.analysesDone ?? 0, icon: CheckCircle2, color: "stat-card-green", iconColor: "text-green-500" },
    { label: "In Progress", value: summary?.inProgress ?? 0, icon: Clock, color: "stat-card-blue", iconColor: "text-blue-500" },
    { label: "Challans Pending", value: summary?.challansPending ?? 0, icon: FileText, color: "stat-card-orange", iconColor: "text-amber-500" },
    { label: "Total Fine (₹)", value: `₹${(summary?.totalFineAmount ?? 0).toLocaleString()}`, icon: TrendingUp, color: "stat-card-teal", iconColor: "text-teal-500" },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Detection Upload</h1>
        <p className="text-sm text-muted-foreground mt-1">Upload traffic footage for AI-powered violation detection</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, color, iconColor }) => (
          <div key={label} className={`stat-card ${color}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">{label}</p>
                <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
              </div>
              <Icon className={`w-5 h-5 ${iconColor}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Upload Form */}
      <div className="max-w-2xl">
        <div className="bg-white rounded-xl border border-border shadow-sm p-6">
          <h2 className="text-base font-semibold text-foreground mb-5 flex items-center gap-2">
            <Upload className="w-4 h-4 text-primary" />
            New Analysis Job
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Drop zone */}
            <div>
              <label className="input-label">Video File</label>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
                  dragging ? "border-primary bg-primary/5" : videoName ? "border-green-400 bg-green-50" : "border-border hover:border-primary/50"
                }`}
              >
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  id="video-upload"
                  onChange={handleFileInput}
                />
                <label htmlFor="video-upload" className="cursor-pointer">
                  {videoName ? (
                    <div className="space-y-1">
                      <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto" />
                      <p className="text-sm font-medium text-green-700">{videoName}</p>
                      <p className="text-xs text-muted-foreground">Click to change</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <CloudUpload className="w-10 h-10 text-muted-foreground/40 mx-auto" />
                      <p className="text-sm font-medium text-foreground">Drop video here or click to browse</p>
                      <p className="text-xs text-muted-foreground">MP4, AVI, MOV up to 2GB</p>
                    </div>
                  )}
                </label>
              </div>
              {/* Or manually enter name */}
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Or type a filename (e.g. traffic_cam_01.mp4)"
                  value={videoName}
                  onChange={(e) => setVideoName(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="input-label flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                Camera Location
              </label>
              {!useCustom ? (
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="input-field"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="Enter camera location..."
                  value={customLocation}
                  onChange={(e) => setCustomLocation(e.target.value)}
                  className="input-field"
                />
              )}
              <button
                type="button"
                onClick={() => setUseCustom(!useCustom)}
                className="text-xs text-primary mt-1.5 hover:underline"
              >
                {useCustom ? "← Choose from list" : "Enter custom location →"}
              </button>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={!videoName.trim() || createJob.isPending}
              className="w-full btn-primary py-3 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Film className="w-4 h-4" />
              {createJob.isPending ? "Submitting..." : "Submit for Analysis"}
            </button>
          </form>
        </div>

        <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-xs text-blue-700 font-medium">How it works</p>
          <ol className="text-xs text-blue-600 mt-1 space-y-0.5 list-decimal list-inside">
            <li>Upload your traffic camera footage</li>
            <li>AI analyzes every frame for traffic violations</li>
            <li>Detected plates are extracted automatically</li>
            <li>Review violations and issue e-challans with one click</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
