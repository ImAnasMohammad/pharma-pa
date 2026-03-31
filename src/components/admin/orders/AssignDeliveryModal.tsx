"use client";

import { useState, useEffect } from "react";
import { 
  Truck, 
  X, 
  Loader2, 
  ShieldCheck, 
  Info,
  ChevronRight,
  ExternalLink
} from "lucide-react";

interface DeliveryPartner {
  id: number;
  name: string;
  is_active: boolean;
}

interface AssignDeliveryModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: number;
  onSuccess: () => void;
}

export default function AssignDeliveryModal({ isOpen, onClose, orderId, onSuccess }: AssignDeliveryModalProps) {
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedPartnerId, setSelectedPartnerId] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchPartners();
    }
  }, [isOpen]);

  const fetchPartners = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/delivery-partners");
      const data = await res.json();
      setPartners(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch partners:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedPartnerId) return;
    
    setSubmitting(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/ship`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delivery_partner_id: selectedPartnerId })
      });

      if (res.ok) {
        onSuccess();
        onClose();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to assign delivery partner");
      }
    } catch (error) {
      alert("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="bg-white rounded-[2.5rem] w-full max-w-lg relative overflow-hidden shadow-2xl animate-in zoom-in-95 slide-in-from-bottom-4 duration-500">
        <div className="p-8 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-zinc-900">Assign Delivery</h2>
              <p className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest mt-0.5">Order #{orderId}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-50 rounded-xl transition-colors text-zinc-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 space-y-6">
          <div className="bg-zinc-50 p-6 rounded-3xl border border-zinc-100 flex items-start gap-4">
            <Info className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-sm text-zinc-600 leading-relaxed italic">
              Select a verified logistics partner to fulfill this shipment. The partner will receive order details and tracking will be initialized.
            </p>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {loading ? (
              <div className="py-12 text-center text-zinc-400 text-sm italic flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-primary/20" />
                Searching for available carriers...
              </div>
            ) : partners.length === 0 ? (
              <div className="py-12 text-center text-zinc-400 text-sm italic">
                No active delivery partners found.
              </div>
            ) : partners.map((partner) => (
              <div 
                key={partner.id}
                onClick={() => setSelectedPartnerId(partner.id)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer group flex items-center justify-between ${
                  selectedPartnerId === partner.id 
                    ? 'border-primary bg-primary/5 ring-4 ring-primary/5' 
                    : 'border-zinc-100 bg-white hover:border-zinc-200 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    selectedPartnerId === partner.id ? 'bg-primary text-white' : 'bg-zinc-50 text-zinc-400 group-hover:bg-zinc-100'
                  }`}>
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-zinc-900 leading-none mb-1">{partner.name}</h4>
                    <div className="flex items-center gap-1.5 text-green-600">
                      <ShieldCheck className="w-3 h-3" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Verified Partner</span>
                    </div>
                  </div>
                </div>
                {selectedPartnerId === partner.id && (
                  <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="p-8 bg-zinc-50 border-t border-zinc-100 flex gap-4">
          <button 
            onClick={onClose}
            className="flex-1 py-4 rounded-3xl text-sm font-bold text-zinc-500 hover:bg-zinc-100 transition-all border border-zinc-200"
          >
            Cancel
          </button>
          <button 
            onClick={handleAssign}
            disabled={!selectedPartnerId || submitting}
            className="flex-[2] bg-primary text-white py-4 rounded-3xl text-sm font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Initializing Shipment...
              </>
            ) : (
              <>
                Confirm Fulfillment
                <ExternalLink className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
