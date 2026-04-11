import { useState, useEffect, useRef } from "react";
import { useListViolations, useGetMessageThread, useSendMessage, getGetMessageThreadQueryKey, getListViolationsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Send, MessageSquare, User, Phone } from "lucide-react";
import { useSearch } from "wouter";

export default function Messages() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const preselectedViolationId = params.get("violationId");
  const preselectedPhone = params.get("phone");

  const [selectedViolationId, setSelectedViolationId] = useState<number | null>(
    preselectedViolationId ? parseInt(preselectedViolationId) : null
  );
  const [messageText, setMessageText] = useState("");
  const queryClient = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: violations } = useListViolations(
    {},
    { query: { queryKey: getListViolationsQueryKey({}) } }
  );

  const { data: messages } = useGetMessageThread(selectedViolationId || 0, {
    query: {
      enabled: !!selectedViolationId,
      queryKey: getGetMessageThreadQueryKey(selectedViolationId || 0),
      refetchInterval: 3000,
    },
  });

  const sendMutation = useSendMessage({
    mutation: {
      onSuccess: () => {
        setMessageText("");
        if (selectedViolationId) {
          queryClient.invalidateQueries({ queryKey: getGetMessageThreadQueryKey(selectedViolationId) });
        }
      },
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const selectedViolation = violations?.find((v) => v.id === selectedViolationId);

  const handleSend = () => {
    if (!messageText.trim() || !selectedViolation) return;
    sendMutation.mutate({
      data: {
        violationId: selectedViolation.id,
        recipientPhone: selectedViolation.ownerPhone,
        content: messageText.trim(),
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Messages</h1>
        <p className="text-sm text-muted-foreground mt-1">Communicate with vehicle owners</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
        <div className="glass-card rounded-xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-border/30">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">Contacts</h3>
          </div>
          <div className="flex-1 overflow-y-auto">
            {violations?.map((v) => (
              <div
                key={v.id}
                onClick={() => setSelectedViolationId(v.id)}
                className={`p-4 border-b border-border/10 cursor-pointer transition-all duration-200 ${
                  selectedViolationId === v.id
                    ? "bg-primary/10 border-l-2 border-l-primary"
                    : "hover:bg-white/5"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
                    <User className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{v.ownerName}</p>
                    <p className="text-xs text-muted-foreground truncate">{v.vehicleNumber} - {v.violationType.replace(/_/g, " ")}</p>
                  </div>
                </div>
              </div>
            ))}
            {(!violations || violations.length === 0) && (
              <div className="p-8 text-center text-muted-foreground text-sm">No contacts</div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 glass-card rounded-xl overflow-hidden flex flex-col">
          {selectedViolation ? (
            <>
              <div className="p-4 border-b border-border/30 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{selectedViolation.ownerName}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Phone className="w-3 h-3" />
                    <span>{selectedViolation.ownerPhone}</span>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages?.map((m) => (
                  <div key={m.id} className={`flex ${m.senderType === "officer" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
                      m.senderType === "officer"
                        ? "bg-primary/20 border border-primary/30 rounded-br-md"
                        : "bg-muted/50 border border-border/30 rounded-bl-md"
                    }`}>
                      <p className="text-sm">{m.content}</p>
                      <div className="flex items-center justify-end gap-2 mt-1">
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(m.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                        <span className={`text-[10px] ${m.status === "delivered" ? "text-primary" : m.status === "failed" ? "text-red-400" : "text-muted-foreground"}`}>
                          {m.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                {(!messages || messages.length === 0) && (
                  <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                    No messages yet. Start a conversation.
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 border-t border-border/30">
                <div className="flex gap-2">
                  <input
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    placeholder="Type a message..."
                    className="flex-1 bg-background/50 border border-border/50 rounded-full px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary/50 placeholder:text-muted-foreground"
                  />
                  <button
                    onClick={handleSend}
                    disabled={!messageText.trim() || sendMutation.isPending}
                    className="bg-primary text-primary-foreground p-2.5 rounded-full hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground space-y-3">
              <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                <MessageSquare className="w-8 h-8 text-primary/50" />
              </div>
              <p className="text-sm">Select a contact to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
