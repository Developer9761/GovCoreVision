import { useState } from "react";
import { useListChallans, usePayChallan, getListChallansQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import { QrCode, Search, CheckCircle, CreditCard, Smartphone, Building2, Shield } from "lucide-react";
import type { Challan } from "@workspace/api-client-react";

export default function OwnerPayment() {
  const queryClient = useQueryClient();
  const [challanNo, setChallanNo] = useState("");
  const [found, setFound] = useState<Challan | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [payMethod, setPayMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [paidResult, setPaidResult] = useState<{ transactionId: string; paidAt: string } | null>(null);

  const { data: allChallans = [] } = useListChallans(
    { status: "all" },
    { query: { enabled: true } }
  );

  const payMutation = usePayChallan({
    mutation: {
      onSuccess: (data) => {
        setPaidResult({ transactionId: data.transactionId, paidAt: data.paidAt });
        queryClient.invalidateQueries({ queryKey: getListChallansQueryKey() });
      },
    },
  });

  const handleSearch = () => {
    const match = allChallans.find(
      (c) => c.challanNumber.toLowerCase() === challanNo.trim().toLowerCase() ||
             c.vehicleNumber.toLowerCase() === challanNo.trim().toLowerCase()
    );
    if (match) {
      setFound(match);
      setNotFound(false);
      setPaidResult(null);
    } else {
      setFound(null);
      setNotFound(true);
    }
  };

  const handlePay = () => {
    if (!found) return;
    payMutation.mutate({ id: found.id, data: { paymentMethod: payMethod } });
  };

  const VIOLATION_LABELS: Record<string, string> = {
    no_helmet: "No Helmet",
    triple_riding: "Triple Riding",
    red_light: "Red Light",
    overspeeding: "Overspeeding",
    wrong_lane: "Wrong Lane",
  };

  return (
    <div className="p-4 sm:p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <QrCode className="w-6 h-6 text-primary" />
          Pay Your Challan
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Enter your challan number or vehicle number to find and pay your fine
        </p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-border shadow-sm p-6 mb-6">
        <label className="input-label">Challan Number or Vehicle Number</label>
        <div className="flex gap-3 mt-1.5">
          <input
            type="text"
            placeholder="e.g. TFC/2026/001001 or MH12AB1234"
            value={challanNo}
            onChange={(e) => setChallanNo(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="input-field flex-1"
          />
          <button onClick={handleSearch} className="btn-primary flex items-center gap-2 whitespace-nowrap">
            <Search className="w-4 h-4" />
            Search
          </button>
        </div>
        {notFound && (
          <p className="text-sm text-red-600 mt-2 flex items-center gap-1">
            No challan found with that number. Please check and try again.
          </p>
        )}
      </div>

      {/* Result */}
      {found && !paidResult && (
        <div className="space-y-5">
          {found.status === "paid" ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
              <CheckCircle className="w-10 h-10 text-green-500 mx-auto mb-3" />
              <h3 className="font-bold text-green-800">Already Paid</h3>
              <p className="text-sm text-green-700 mt-1">This challan has already been settled.</p>
            </div>
          ) : (
            <>
              {/* Challan info + QR side by side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="bg-white rounded-xl border border-border shadow-sm p-5">
                  <h3 className="text-sm font-semibold text-foreground mb-3">Challan Details</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Challan No.</span>
                      <span className="font-mono text-primary text-xs font-bold">{found.challanNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Vehicle</span>
                      <span className="plate-badge">{found.vehicleNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Violation</span>
                      <span className="font-medium">{VIOLATION_LABELS[found.violationType] || found.violationType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Location</span>
                      <span className="text-right text-xs max-w-[150px]">{found.location}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Due Date</span>
                      <span>{new Date(found.dueDate).toLocaleDateString()}</span>
                    </div>
                    <div className="border-t border-border pt-2 flex justify-between font-bold">
                      <span>Fine Amount</span>
                      <span className="text-green-700 text-lg">₹{found.fineAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* QR Code */}
                <div className="bg-white rounded-xl border border-border shadow-sm p-5 flex flex-col items-center justify-center text-center">
                  <p className="text-sm font-semibold text-foreground mb-3">Scan to Pay via UPI</p>
                  <div className="bg-white p-3 rounded-xl border-2 border-border">
                    <QRCodeSVG value={found.qrCodeData} size={140} level="H" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">GPay, PhonePe, Paytm</p>
                </div>
              </div>

              {/* Payment method */}
              <div className="bg-white rounded-xl border border-border shadow-sm p-5">
                <p className="text-sm font-semibold text-foreground mb-3">Pay Online</p>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {([
                    { id: "upi", label: "UPI", icon: Smartphone },
                    { id: "card", label: "Card", icon: CreditCard },
                    { id: "netbanking", label: "Net Banking", icon: Building2 },
                  ] as const).map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => setPayMethod(id)}
                      className={`p-3 rounded-lg border text-center transition-all ${
                        payMethod === id ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
                      }`}
                    >
                      <Icon className={`w-5 h-5 mx-auto mb-1 ${payMethod === id ? "text-primary" : "text-muted-foreground"}`} />
                      <p className="text-xs font-medium">{label}</p>
                    </button>
                  ))}
                </div>
                <button
                  onClick={handlePay}
                  disabled={payMutation.isPending}
                  className="w-full btn-primary py-3 flex items-center justify-center gap-2"
                >
                  <Shield className="w-4 h-4" />
                  {payMutation.isPending ? "Processing..." : `Pay ₹${found.fineAmount.toLocaleString()}`}
                </button>
                <p className="text-xs text-center text-muted-foreground mt-2">🔒 Secured payment</p>
              </div>
            </>
          )}
        </div>
      )}

      {/* Success */}
      {paidResult && found && (
        <div className="bg-white rounded-2xl border border-border shadow-sm p-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-green-100 flex items-center justify-center mb-4">
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Payment Successful!</h2>
          <p className="text-sm text-muted-foreground mt-1">Your challan has been settled</p>
          <div className="bg-muted/30 rounded-lg p-4 mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Challan</span>
              <span className="font-mono text-xs">{found.challanNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Transaction ID</span>
              <span className="font-mono text-xs text-primary">{paidResult.transactionId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Amount Paid</span>
              <span className="font-bold text-green-600">₹{found.fineAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Paid At</span>
              <span>{new Date(paidResult.paidAt).toLocaleString()}</span>
            </div>
          </div>
          <button
            onClick={() => { setFound(null); setChallanNo(""); setPaidResult(null); }}
            className="btn-primary mt-5"
          >
            Pay Another Challan
          </button>
        </div>
      )}
    </div>
  );
}
