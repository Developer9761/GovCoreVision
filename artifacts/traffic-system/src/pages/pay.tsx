import { useState } from "react";
import { useGetChallan, usePayChallan, getGetChallanQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { ArrowLeft, CreditCard, Smartphone, Building2, CheckCircle, Shield, QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useQueryClient } from "@tanstack/react-query";

export default function Pay() {
  const { id } = useParams<{ id: string }>();
  const challanId = parseInt(id || "0");
  const queryClient = useQueryClient();
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [transactionResult, setTransactionResult] = useState<{ message: string; transactionId: string; paidAt: string } | null>(null);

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
      <div className="p-8 max-w-md mx-auto">
        <div className="bg-white rounded-2xl border border-border shadow-sm p-8 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Payment Successful</h2>
          <p className="text-sm text-muted-foreground">{transactionResult.message}</p>
          <div className="space-y-2 text-left bg-muted/30 rounded-lg p-4 mt-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Transaction ID</span>
              <span className="font-mono text-primary text-xs">{transactionResult.transactionId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Challan</span>
              <span className="font-mono text-xs">{challan.challanNumber}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Amount Paid</span>
              <span className="font-bold text-green-600">₹{challan.fineAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Date</span>
              <span>{new Date(transactionResult.paidAt).toLocaleString()}</span>
            </div>
          </div>
          <Link href="/challans">
            <span className="inline-block btn-primary mt-4 cursor-pointer">Back to Challans</span>
          </Link>
        </div>
      </div>
    );
  }

  if (challan.status === "paid") {
    return (
      <div className="p-8 max-w-md mx-auto">
        <div className="bg-white rounded-2xl border border-border shadow-sm p-8 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-xl font-bold">Already Paid</h2>
          <p className="text-sm text-muted-foreground">This challan has already been paid.</p>
          <Link href="/challans">
            <span className="inline-block btn-primary cursor-pointer">Back to Challans</span>
          </Link>
        </div>
      </div>
    );
  }

  const methods = [
    { id: "upi" as const, label: "UPI", icon: Smartphone },
    { id: "card" as const, label: "Card", icon: CreditCard },
    { id: "netbanking" as const, label: "Net Banking", icon: Building2 },
  ];

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/challans">
          <span className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground cursor-pointer">
            <ArrowLeft className="w-4 h-4" /> Back
          </span>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Pay Challan</h1>
          <p className="text-sm text-primary font-mono mt-0.5">{challan.challanNumber}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* QR Code */}
        <div className="bg-white rounded-xl border border-border shadow-sm p-6 text-center space-y-4">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2 justify-center">
            <QrCode className="w-4 h-4 text-primary" />
            Scan to Pay
          </h2>
          <div className="flex justify-center">
            <div className="bg-white p-4 rounded-xl border-2 border-border">
              <QRCodeSVG value={challan.qrCodeData} size={160} level="H" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Scan with any UPI app (GPay, PhonePe, Paytm)</p>
        </div>

        {/* Summary */}
        <div className="bg-white rounded-xl border border-border shadow-sm p-6 space-y-3">
          <h2 className="text-sm font-semibold text-foreground">Challan Summary</h2>
          <div className="space-y-2.5">
            {[
              ["Vehicle", challan.vehicleNumber],
              ["Violation", challan.violationType.replace(/_/g, " ")],
              ["Due Date", new Date(challan.dueDate).toLocaleDateString()],
              ["Officer", challan.officer],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-medium text-right">{value}</span>
              </div>
            ))}
            <div className="border-t border-border pt-2 mt-2">
              <div className="flex justify-between">
                <span className="text-sm font-semibold">Total Amount</span>
                <span className="text-xl font-bold text-primary">₹{challan.fineAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="bg-white rounded-xl border border-border shadow-sm p-6 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">Payment Method</h2>
        <div className="grid grid-cols-3 gap-3">
          {methods.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setPaymentMethod(id)}
              className={`p-4 rounded-lg border text-center transition-all ${
                paymentMethod === id
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border hover:border-primary/40"
              }`}
            >
              <Icon className={`w-6 h-6 mx-auto mb-2 ${paymentMethod === id ? "text-primary" : "text-muted-foreground"}`} />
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
          {payMutation.isPending ? "Processing..." : `Pay ₹${challan.fineAmount.toLocaleString()}`}
        </button>
        <p className="text-xs text-center text-muted-foreground">🔒 Secured by 256-bit SSL encryption</p>
      </div>
    </div>
  );
}
