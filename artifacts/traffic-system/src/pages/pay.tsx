import { useState } from "react";
import { useGetChallan, usePayChallan, getGetChallanQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { ArrowLeft, CreditCard, Smartphone, Building2, CheckCircle, Shield } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useQueryClient } from "@tanstack/react-query";

export default function Pay() {
  const { id } = useParams<{ id: string }>();
  const challanId = parseInt(id || "0");
  const queryClient = useQueryClient();
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [transactionResult, setTransactionResult] = useState<any>(null);

  const { data: challan, isLoading } = useGetChallan(challanId, {
    query: { enabled: !!challanId },
  });

  const payMutation = usePayChallan({
    mutation: {
      onSuccess: (data) => {
        setPaymentSuccess(true);
        setTransactionResult(data);
        queryClient.invalidateQueries({ queryKey: getGetChallanQueryKey(challanId) });
      },
    },
  });

  const handlePay = () => {
    payMutation.mutate({ id: challanId, data: { paymentMethod } });
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;
  }

  if (!challan) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">Challan not found</div>;
  }

  if (paymentSuccess && transactionResult) {
    return (
      <div className="max-w-md mx-auto mt-12">
        <div className="glass-card rounded-xl p-8 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-400" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Payment Successful</h2>
          <p className="text-sm text-muted-foreground">{transactionResult.message}</p>
          <div className="space-y-2 text-left glass-card rounded-lg p-4 mt-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Transaction ID</span>
              <span className="font-mono text-primary">{transactionResult.transactionId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Challan</span>
              <span className="font-mono">{challan.challanNumber}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Amount Paid</span>
              <span className="font-bold text-green-400">Rs. {challan.fineAmount}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Date</span>
              <span>{new Date(transactionResult.paidAt).toLocaleString()}</span>
            </div>
          </div>
          <Link href="/challans">
            <span className="inline-block glass-button px-6 py-2 rounded-lg text-sm cursor-pointer mt-4">Back to Challans</span>
          </Link>
        </div>
      </div>
    );
  }

  if (challan.status === "paid") {
    return (
      <div className="max-w-md mx-auto mt-12">
        <div className="glass-card rounded-xl p-8 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-400" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Already Paid</h2>
          <p className="text-sm text-muted-foreground">This challan has already been paid.</p>
          <Link href="/challans">
            <span className="inline-block glass-button px-6 py-2 rounded-lg text-sm cursor-pointer mt-4">Back to Challans</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/challans/${challan.id}`}>
          <span className="glass-button p-2 rounded-lg cursor-pointer inline-flex">
            <ArrowLeft className="w-4 h-4" />
          </span>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Pay Challan</h1>
          <p className="text-sm text-primary font-mono mt-1">{challan.challanNumber}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card rounded-xl p-6 space-y-4 text-center">
          <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground">Scan to Pay</h2>
          <div className="flex justify-center">
            <div className="bg-white p-4 rounded-xl">
              <QRCodeSVG value={challan.qrCodeData} size={180} level="H" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Scan with any UPI app</p>
        </div>

        <div className="glass-card rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground">Challan Summary</h2>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Vehicle</span>
              <span className="font-mono">{challan.vehicleNumber}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Owner</span>
              <span>{challan.ownerName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Violation</span>
              <span className="text-red-400">{challan.violationType.replace(/_/g, " ")}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Due Date</span>
              <span>{new Date(challan.dueDate).toLocaleDateString()}</span>
            </div>
            <div className="border-t border-border/30 pt-2 mt-2">
              <div className="flex justify-between">
                <span className="text-sm font-semibold text-foreground">Total Amount</span>
                <span className="text-xl font-bold text-primary">Rs. {challan.fineAmount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-xl p-6 space-y-4">
        <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground">Payment Method</h2>
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => setPaymentMethod("upi")}
            className={`p-4 rounded-lg border text-center transition-all duration-300 ${paymentMethod === "upi" ? "border-primary bg-primary/10 shadow-[0_0_15px_rgba(0,255,255,0.15)]" : "border-border/50 hover:border-primary/30"}`}
          >
            <Smartphone className="w-6 h-6 mx-auto mb-2 text-primary" />
            <p className="text-xs font-medium">UPI</p>
          </button>
          <button
            onClick={() => setPaymentMethod("card")}
            className={`p-4 rounded-lg border text-center transition-all duration-300 ${paymentMethod === "card" ? "border-primary bg-primary/10 shadow-[0_0_15px_rgba(0,255,255,0.15)]" : "border-border/50 hover:border-primary/30"}`}
          >
            <CreditCard className="w-6 h-6 mx-auto mb-2 text-primary" />
            <p className="text-xs font-medium">Card</p>
          </button>
          <button
            onClick={() => setPaymentMethod("netbanking")}
            className={`p-4 rounded-lg border text-center transition-all duration-300 ${paymentMethod === "netbanking" ? "border-primary bg-primary/10 shadow-[0_0_15px_rgba(0,255,255,0.15)]" : "border-border/50 hover:border-primary/30"}`}
          >
            <Building2 className="w-6 h-6 mx-auto mb-2 text-primary" />
            <p className="text-xs font-medium">Net Banking</p>
          </button>
        </div>

        <button
          onClick={handlePay}
          disabled={payMutation.isPending}
          className="w-full bg-primary text-primary-foreground px-6 py-3 rounded-lg text-sm font-bold hover:bg-primary/90 transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,255,255,0.2)]"
        >
          <Shield className="w-4 h-4" />
          {payMutation.isPending ? "Processing..." : `Pay Rs. ${challan.fineAmount}`}
        </button>
        <p className="text-xs text-center text-muted-foreground">Secured by 256-bit SSL encryption</p>
      </div>
    </div>
  );
}
