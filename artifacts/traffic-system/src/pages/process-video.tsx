import { useState } from "react";
import { useProcessVideo } from "@workspace/api-client-react";
import { Upload, Play, AlertTriangle, Car, Bike, Truck, Video } from "lucide-react";

const vehicleIcons: Record<string, any> = {
  bike: Bike,
  car: Car,
  truck: Truck,
};

const violationColors: Record<string, string> = {
  no_helmet: "#ef4444",
  triple_riding: "#f59e0b",
  red_light: "#ec4899",
};

const violationLabels: Record<string, string> = {
  no_helmet: "No Helmet",
  triple_riding: "Triple Riding",
  red_light: "Red Light",
};

export default function ProcessVideo() {
  const [videoName, setVideoName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const processMutation = useProcessVideo();

  const handleProcess = async () => {
    if (!videoName.trim()) {
      setVideoName("traffic_cam_01.mp4");
    }

    setIsProcessing(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 95) {
          clearInterval(interval);
          return 95;
        }
        return p + Math.random() * 15;
      });
    }, 200);

    try {
      await processMutation.mutateAsync({
        data: { videoFileName: videoName || "traffic_cam_01.mp4" },
      });
      setProgress(100);
    } finally {
      clearInterval(interval);
      setIsProcessing(false);
    }
  };

  const results = processMutation.data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Video Processing</h1>
        <p className="text-sm text-muted-foreground mt-1">YOLO-based traffic violation detection</p>
      </div>

      <div className="glass-card rounded-xl p-6 space-y-4">
        <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground">Upload Video</h2>
        <div className="border-2 border-dashed border-border/50 rounded-xl p-8 text-center hover:border-primary/30 transition-colors">
          <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
            <Upload className="w-8 h-8 text-primary/50" />
          </div>
          <p className="text-sm text-muted-foreground mb-2">Drop your traffic video here or enter filename</p>
          <input
            value={videoName}
            onChange={(e) => setVideoName(e.target.value)}
            placeholder="traffic_cam_01.mp4"
            className="bg-background/50 border border-border/50 rounded-lg px-4 py-2 text-sm text-foreground text-center w-64 focus:outline-none focus:border-primary/50"
          />
        </div>

        <button
          onClick={handleProcess}
          disabled={isProcessing}
          className="w-full bg-primary text-primary-foreground px-6 py-3 rounded-lg text-sm font-bold hover:bg-primary/90 transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,255,255,0.2)] disabled:opacity-50"
        >
          {isProcessing ? (
            <>
              <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              Processing with YOLO...
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Start Detection
            </>
          )}
        </button>

        {isProcessing && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Analyzing frames...</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-background/50 rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-blue-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {results && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-card rounded-xl p-5 text-center">
              <p className="text-xs text-muted-foreground tracking-wider uppercase mb-1">Frames Processed</p>
              <p className="text-2xl font-bold text-foreground">{results.totalFramesProcessed}</p>
            </div>
            <div className="glass-card rounded-xl p-5 text-center">
              <p className="text-xs text-muted-foreground tracking-wider uppercase mb-1">Vehicles Detected</p>
              <p className="text-2xl font-bold text-primary">{results.vehiclesDetected}</p>
            </div>
            <div className="glass-card rounded-xl p-5 text-center">
              <p className="text-xs text-muted-foreground tracking-wider uppercase mb-1">Violations Found</p>
              <p className="text-2xl font-bold text-red-400">{results.violationsFound.length}</p>
            </div>
          </div>

          <div className="glass-card rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground">Detection Visualization</h2>
            <div className="relative w-full h-[400px] bg-background/80 rounded-xl border border-border/30 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-background/50 to-background/80">
                <div className="absolute top-2 left-3 text-xs text-primary/60 font-mono">YOLO v8 Detection Output</div>
                <div className="absolute top-2 right-3 flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-xs text-red-400 font-mono">REC</span>
                </div>

                {results.violationsFound.map((v, i) => {
                  const color = violationColors[v.violationType] || "#00d4ff";
                  const bbox = v.boundingBox;
                  return (
                    <div key={i}>
                      <div
                        className="absolute border-2 rounded"
                        style={{
                          left: `${(bbox?.x || 0) / 10}%`,
                          top: `${(bbox?.y || 0) / 6 + 10}%`,
                          width: `${Math.max((bbox?.width || 100) / 12, 8)}%`,
                          height: `${Math.max((bbox?.height || 100) / 6, 12)}%`,
                          borderColor: color,
                          boxShadow: `0 0 10px ${color}40`,
                        }}
                      >
                        <div
                          className="absolute -top-5 left-0 px-1.5 py-0.5 text-[10px] font-mono rounded"
                          style={{ backgroundColor: color, color: "#fff" }}
                        >
                          {v.vehicleType} - {violationLabels[v.violationType] || v.violationType} ({Math.round(v.confidence * 100)}%)
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground font-mono">
                    <Video className="w-3 h-3 inline mr-1" />
                    {videoName || "traffic_cam_01.mp4"}
                  </span>
                  <span className="text-xs text-muted-foreground font-mono">
                    {results.totalFramesProcessed} frames | {results.vehiclesDetected} vehicles
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-xl p-6">
            <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground mb-4">Detected Violations</h2>
            <div className="space-y-3">
              {results.violationsFound.map((v, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-background/30 border border-border/20 hover:bg-white/5 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${violationColors[v.violationType]}20` }}>
                      <AlertTriangle className="w-4 h-4" style={{ color: violationColors[v.violationType] }} />
                    </div>
                    <div>
                      <p className="text-sm font-medium capitalize">{v.vehicleType}</p>
                      <p className="text-xs text-muted-foreground">{violationLabels[v.violationType] || v.violationType}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-mono text-primary">{Math.round(v.confidence * 100)}%</p>
                    <p className="text-xs text-muted-foreground">Frame #{v.frameNumber}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
