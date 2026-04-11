import { useGetChallan } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { ArrowLeft, QrCode, Calendar, Phone, User, Car } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

export default function ChallanDetail() {
  const { id } = useParams<{ id: string }>();
  const challanId = parseInt(id || "0");

  const { data: challan, isLoading } = useGetChallan(challanId, {
    query: { enabled: !!challanId },
  });

  if (isLoading) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;
  }

  if (!challan) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">Challan not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/challans">
          <span className="glass-button p-2 rounded-lg cursor-pointer inline-flex">
            <ArrowLeft className="w-4 h-4" />
          </span>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">E-Challan</h1>
          <p className="text-sm text-primary font-mono mt-1">{challan.challanNumber}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="glass-card rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground">Challan Details</h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Car className="w-4 h-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Vehicle Number</p>
                  <p className="text-sm font-mono">{challan.vehicleNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Owner</p>
                  <p className="text-sm">{challan.ownerName}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="text-sm font-mono">{challan.ownerPhone}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Violation</p>
                <span className="text-xs px-2 py-1 rounded-full bg-destructive/10 text-red-400 border border-red-500/20 inline-block mt-1">
                  {challan.violationType.replace(/_/g, " ")}
                </span>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Fine Amount</p>
                <p className="text-2xl font-bold text-foreground mt-1">Rs. {challan.fineAmount}</p>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Due Date</p>
                  <p className="text-sm">{new Date(challan.dueDate).toLocaleDateString()}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <span className={`text-xs px-3 py-1.5 rounded-full inline-block mt-1 ${challan.status === "unpaid" ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-green-500/10 text-green-400 border border-green-500/20"}`}>
                  {challan.status === "paid" ? "PAID" : "UNPAID"}
                </span>
              </div>
              {challan.paidAt && (
                <div>
                  <p className="text-xs text-muted-foreground">Paid On</p>
                  <p className="text-sm text-green-400">{new Date(challan.paidAt).toLocaleString()}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card rounded-xl p-6 space-y-4 text-center">
            <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground">Payment QR Code</h2>
            <p className="text-xs text-muted-foreground">Scan this QR code to pay the challan</p>
            <div className="flex justify-center">
              <div className="bg-white p-4 rounded-xl">
                <QRCodeSVG value={challan.qrCodeData} size={200} level="H" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground font-mono">{challan.challanNumber}</p>
            {challan.status === "unpaid" && (
              <Link href={`/pay/${challan.id}`}>
                <span className="inline-block bg-primary text-primary-foreground px-6 py-3 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors cursor-pointer mt-2">
                  Pay Online - Rs. {challan.fineAmount}
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
