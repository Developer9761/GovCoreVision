import { useState, useEffect, useRef } from "react";
import {
  useListChallans,
  useGetMessageThread,
  useSendMessage,
  getGetMessageThreadQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Send, Search, ArrowLeft, ShieldAlert } from "lucide-react";
import type { Challan } from "@workspace/api-client-react";

const VIOLATION_LABELS: Record<string, string> = {
  no_helmet: "No Helmet",
  triple_riding: "Triple Riding",
  red_light: "Red Light",
  overspeeding: "Overspeeding",
  wrong_lane: "Wrong Lane",
};

function useQParam(name: string) {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(name);
}

export default function Messages() {
  const queryClient = useQueryClient();
  const vParam = useQParam("v");
  const [selVid, setSelVid] = useState<number | null>(vParam ? parseInt(vParam) : null);
  const [selChallan, setSelChallan] = useState<Challan | null>(null);
  const [msgText, setMsgText] = useState("");
  const [search, setSearch] = useState("");
  const [showList, setShowList] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { data: challans = [] } = useListChallans({ status: "all" }, { query: { refetchInterval: 8000 } });

  const { data: messages = [], refetch } = useGetMessageThread(selVid ?? 0, {
    query: { enabled: !!selVid, refetchInterval: 4000 },
  });

  const sendMsg = useSendMessage({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMessageThreadQueryKey(selVid ?? 0) });
        refetch();
        setMsgText("");
        if (textareaRef.current) textareaRef.current.style.height = "auto";
      },
    },
  });

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  useEffect(() => {
    if (selVid && challans.length) {
      const c = challans.find((ch) => ch.violationId === selVid);
      if (c) setSelChallan(c);
    }
  }, [selVid, challans]);

  const select = (c: Challan) => { setSelVid(c.violationId); setSelChallan(c); setShowList(false); };

  const send = () => {
    if (!msgText.trim() || !selVid || !selChallan) return;
    sendMsg.mutate({ data: { violationId: selVid, recipientPhone: selChallan.ownerPhone || "0000000000", content: msgText.trim() } });
  };

  const filtered = challans.filter(
    (c) => c.vehicleNumber.toLowerCase().includes(search.toLowerCase()) ||
           c.challanNumber.toLowerCase().includes(search.toLowerCase()) ||
           (c.ownerPhone || "").includes(search)
  );

  const timeStr = (d: string) => new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const timeAgo = (d: string) => {
    const s = (Date.now() - new Date(d).getTime()) / 1000;
    if (s < 60) return "now"; if (s < 3600) return `${Math.floor(s / 60)}m`;
    if (s < 86400) return `${Math.floor(s / 3600)}h`; return new Date(d).toLocaleDateString();
  };

  return (
    <div className="flex" style={{ height: "calc(100dvh - 41px)" }}>
      {/* Left: conversation list */}
      <div className={`w-full sm:w-80 lg:w-96 border-r border-border bg-card flex-shrink-0 flex flex-col ${!showList && selVid ? "hidden sm:flex" : "flex"}`}>
        <div className="px-4 py-3.5 bg-primary">
          <p className="text-white font-bold text-sm flex items-center gap-2"><MessageSquare className="w-4 h-4" />Officer Messages</p>
          <p className="text-white/60 text-[10px] mt-0.5">{challans.length} active threads</p>
        </div>
        <div className="p-3 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input type="text" placeholder="Search vehicle, challan..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-primary bg-background" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">No challans yet</div>
          ) : filtered.map((c) => (
            <div key={c.id} onClick={() => select(c)}
              className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-muted/40 border-b border-border/40 transition-colors ${selVid === c.violationId ? "bg-primary/5 border-l-4 border-l-primary" : ""}`}>
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                {c.vehicleNumber.slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between gap-1">
                  <span className="text-sm font-semibold truncate">{c.vehicleNumber}</span>
                  <span className="text-[10px] text-muted-foreground flex-shrink-0">{timeAgo(c.createdAt)}</span>
                </div>
                <p className="text-xs text-muted-foreground truncate">{VIOLATION_LABELS[c.violationType] || c.violationType} · ₹{c.fineAmount.toLocaleString()}</p>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground/60 truncate">{c.ownerPhone || "No phone"}</span>
                  <span className={`text-[10px] font-medium ${c.status === "paid" ? "text-green-600" : "text-amber-600"}`}>{c.status}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: chat */}
      <div className={`flex-1 flex flex-col ${showList && !selVid ? "hidden sm:flex" : "flex"}`}>
        {!selVid ? (
          <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-muted/30 to-primary/5">
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4"><ShieldAlert className="w-9 h-9 text-primary/40" /></div>
              <p className="font-semibold text-foreground">GovCore Officer Messaging</p>
              <p className="text-sm text-muted-foreground mt-1">Select a challan to message the vehicle owner</p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card shadow-sm flex-shrink-0">
              <button onClick={() => setShowList(true)} className="sm:hidden text-muted-foreground hover:text-foreground"><ArrowLeft className="w-5 h-5" /></button>
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">{selChallan?.vehicleNumber.slice(0, 2) ?? "??"}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-foreground">{selChallan?.vehicleNumber ?? "Vehicle"}</p>
                <p className="text-xs text-green-600">{selChallan?.ownerPhone || "No phone on record"}</p>
              </div>
              {selChallan && (
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-mono text-primary">{selChallan.challanNumber}</p>
                  <p className="text-xs text-muted-foreground">{VIOLATION_LABELS[selChallan.violationType] || selChallan.violationType}</p>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2" style={{ backgroundImage: "radial-gradient(circle at 50% 50%, #f0fdf4 0%, #e8f4fd 100%)" }}>
              <div className="flex justify-center mb-3">
                <span className="text-[10px] text-muted-foreground bg-white/80 border border-border/50 px-3 py-1 rounded-full shadow-sm">
                  Messages sent via GovCore Traffic Portal
                </span>
              </div>
              {messages.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="w-8 h-8 text-muted-foreground/20 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No messages yet. Start the conversation.</p>
                </div>
              ) : messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.senderType === "officer" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] sm:max-w-[60%] px-4 py-2.5 rounded-2xl shadow-sm break-words ${
                    msg.senderType === "officer" ? "bg-primary text-white rounded-br-none" : "bg-white text-foreground border border-border/50 rounded-bl-none"
                  }`}>
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                    <div className={`flex items-center gap-1 mt-1 ${msg.senderType === "officer" ? "justify-end" : ""}`}>
                      <span className={`text-[10px] ${msg.senderType === "officer" ? "text-white/60" : "text-muted-foreground"}`}>{timeStr(msg.sentAt)}</span>
                      {msg.senderType === "officer" && <span className="text-[10px] text-white/70">✓✓</span>}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            <div className="p-3 border-t border-border bg-card flex-shrink-0">
              <div className="flex items-end gap-2">
                <textarea ref={textareaRef} rows={1} placeholder="Type a message..." value={msgText}
                  onChange={(e) => { setMsgText(e.target.value); e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 100) + "px"; }}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                  className="flex-1 resize-none border border-border rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary overflow-hidden" />
                <button onClick={send} disabled={!msgText.trim() || sendMsg.isPending}
                  className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 hover:opacity-90 disabled:opacity-40 shadow-md transition-all">
                  <Send className="w-4 h-4" />
                </button>
              </div>
              {selChallan?.ownerPhone && (
                <p className="text-[10px] text-muted-foreground mt-1.5 px-1">📱 {selChallan.ownerPhone} · Enter to send, Shift+Enter for newline</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
