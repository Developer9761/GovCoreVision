import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { useCreateJob, useGetDashboardSummary } from "@workspace/api-client-react";
import { Upload, CloudUpload, MapPin, Film, CheckCircle2, Clock, FileText, TrendingUp, Play, Scan, Cpu, X } from "lucide-react";

export default function DetectionUpload() {
  const [, navigate] = useLocation();
  const [videoName, setVideoName] = useState("");
  const [location, setLocation] = useState("");
  const [dragging, setDragging] = useState(false);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [isProcessingAnim, setIsProcessingAnim] = useState(false);
  const [scanLine, setScanLine] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: summary } = useGetDashboardSummary();

  const createJob = useCreateJob({
    mutation: {
      onSuccess: (job) => {
        setIsProcessingAnim(false);
        navigate(`/jobs/${job.id}`);
      },
      onError: () => setIsProcessingAnim(false),
    },
  });

  const handleFile = (file: File) => {
    setVideoName(file.name);
    if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
    setVideoPreviewUrl(URL.createObjectURL(file));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("video/")) handleFile(file);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoName.trim()) return;
    setIsProcessingAnim(true);
    createJob.mutate({ data: { videoName: videoName.trim(), location: location || "Traffic Enforcement Zone" } });
  };

  const statCards = [
    { label: "Analyses Done", value: summary?.analysesDone ?? 0, icon: CheckCircle2, color: "stat-card-green", iconColor: "text-green-500" },
    { label: "In Progress", value: summary?.inProgress ?? 0, icon: Clock, color: "stat-card-blue", iconColor: "text-blue-500" },
    { label: "Challans Pending", value: summary?.challansPending ?? 0, icon: FileText, color: "stat-card-orange", iconColor: "text-amber-500" },
    { label: "Total Fine (₹)", value: `₹${(summary?.totalFineAmount ?? 0).toLocaleString()}`, icon: TrendingUp, color: "stat-card-teal", iconColor: "text-teal-500" },
  ];

  return (
    <div className="page-padding">
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-foreground">Detection Upload</h1>
        <p className="text-sm text-muted-foreground mt-1">Upload traffic footage for AI-powered violation detection</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {statCards.map(({ label, value, icon: Icon, color, iconColor }) => (
          <div key={label} className={`stat-card ${color}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">{label}</p>
                <p className="text-xl sm:text-2xl font-bold text-foreground mt-1">{value}</p>
              </div>
              <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${iconColor} flex-shrink-0`} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Form */}
        <div className="bg-card rounded-xl border border-border shadow-sm p-4 sm:p-6">
          <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
            <Upload className="w-4 h-4 text-primary" />
            New Analysis Job
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Drop zone */}
            <div>
              <label className="input-label">Video File</label>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer ${
                  dragging ? "border-primary bg-primary/5" : videoName ? "border-green-400 bg-green-50" : "border-border hover:border-primary/50"
                }`}
              >
                <input ref={fileInputRef} type="file" accept="video/*" className="hidden" onChange={handleFileInput} />
                {videoName ? (
                  <div className="space-y-1">
                    <CheckCircle2 className="w-7 h-7 text-green-500 mx-auto" />
                    <p className="text-sm font-medium text-green-700 truncate max-w-xs mx-auto">{videoName}</p>
                    <p className="text-xs text-muted-foreground">Click to change file</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <CloudUpload className="w-9 h-9 text-muted-foreground/30 mx-auto" />
                    <p className="text-sm font-medium text-foreground">Drop video here or click to browse</p>
                    <p className="text-xs text-muted-foreground">MP4, AVI, MOV, MKV</p>
                  </div>
                )}
              </div>
              <div className="mt-2">
                <input
                  type="text"
                  placeholder="Or type a filename (e.g. traffic_cam_01.mp4)"
                  value={videoName}
                  onChange={(e) => setVideoName(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            {/* Location — manual entry only */}
            <div>
              <label className="input-label flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                Camera Location
              </label>
              <input
                type="text"
                placeholder="Enter camera location (e.g. MG Road Junction, Bengaluru)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="input-field"
              />
              <p className="text-xs text-muted-foreground mt-1">Enter the physical location of the traffic camera</p>
            </div>

            <button
              type="submit"
              disabled={!videoName.trim() || createJob.isPending}
              className="w-full btn-primary py-3 flex items-center justify-center gap-2 disabled:opacity-50 text-sm font-semibold"
            >
              <Film className="w-4 h-4" />
              {createJob.isPending ? "Submitting..." : "Submit for Analysis"}
            </button>
          </form>

          <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-700 font-medium mb-1">How it works</p>
            <ol className="text-xs text-blue-600 space-y-0.5 list-decimal list-inside">
              <li>Upload traffic camera footage</li>
              <li>AI scans every frame for violations</li>
              <li>Number plates extracted automatically</li>
              <li>Issue e-challans per violation with one click</li>
            </ol>
          </div>
        </div>

        {/* Video Preview & Processing */}
        <div className="bg-card rounded-xl border border-border shadow-sm p-4 sm:p-6">
          <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
            <Play className="w-4 h-4 text-primary" />
            Video Preview
          </h2>

          {!videoPreviewUrl ? (
            <div className="flex flex-col items-center justify-center h-48 sm:h-64 border-2 border-dashed border-border rounded-xl text-center">
              <Film className="w-10 h-10 text-muted-foreground/20 mb-3" />
              <p className="text-sm text-muted-foreground">Upload a video to preview it here</p>
              <p className="text-xs text-muted-foreground/60 mt-1">The video will play before analysis</p>
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden bg-black">
              <video
                src={videoPreviewUrl}
                controls
                className="w-full rounded-xl"
                style={{ maxHeight: "260px" }}
              >
                Your browser does not support video.
              </video>

              {/* Processing overlay */}
              {isProcessingAnim && (
                <div className="absolute inset-0 bg-black/75 rounded-xl flex flex-col items-center justify-center gap-3">
                  {/* Scan line animation */}
                  <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
                    <div
                      className="absolute left-0 right-0 h-0.5 bg-primary/70 shadow-[0_0_8px_rgba(0,255,200,0.8)]"
                      style={{
                        animation: "scanLine 2s linear infinite",
                        top: "0%",
                      }}
                    />
                    {/* Grid overlay */}
                    <div className="absolute inset-0 opacity-10" style={{
                      backgroundImage: "linear-gradient(rgba(0,255,200,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,200,0.5) 1px, transparent 1px)",
                      backgroundSize: "40px 40px"
                    }} />
                  </div>
                  <Cpu className="w-8 h-8 text-primary animate-pulse" />
                  <div className="text-center">
                    <p className="text-white text-sm font-semibold">AI Analyzing...</p>
                    <p className="text-white/60 text-xs mt-0.5">Detecting violations & extracting plates</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {videoPreviewUrl && !isProcessingAnim && (
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setVideoPreviewUrl(null);
                  setVideoName("");
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="btn-ghost text-xs py-1.5 px-3 flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Remove
              </button>
              <p className="text-xs text-muted-foreground">Ready for AI analysis</p>
            </div>
          )}

          {/* Info boxes */}
          <div className="grid grid-cols-2 gap-3 mt-4">
            {[
              { icon: Scan, label: "YOLO Detection", desc: "v8 model" },
              { icon: Cpu, label: "Plate OCR", desc: "Indian plates" },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="bg-muted/50 rounded-lg p-3 flex items-center gap-2">
                <Icon className="w-4 h-4 text-primary flex-shrink-0" />
                <div>
                  <p className="text-xs font-medium text-foreground">{label}</p>
                  <p className="text-[10px] text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scanLine {
          0% { top: 0%; }
          100% { top: 100%; }
        }
      `}</style>
    </div>
  );
}
