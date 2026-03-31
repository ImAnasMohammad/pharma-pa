"use client";

import { useState } from "react";
import { X, Save, AlertCircle, Loader2, Edit3, MessageSquare } from "lucide-react";
import SearchableSelect from "@/components/ui/SearchableSelect";

interface InventoryAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  branches: { id: number; name: string }[];
  medicines: { id: number; name: string }[];
}

export default function InventoryAdjustmentModal({ isOpen, onClose, onSuccess, branches, medicines }: InventoryAdjustmentModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    medicine_id: "",
    branch_id: "",
    quantity: "",
    reason: ""
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ADJUST",
          data: {
            medicine_id: parseInt(formData.medicine_id),
            branch_id: parseInt(formData.branch_id),
            quantity: parseInt(formData.quantity),
            reason: formData.reason
          }
        })
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to adjust stock");

      onSuccess();
      onClose();
      setFormData({ medicine_id: "", branch_id: "", quantity: "", reason: "" });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl border border-zinc-100 flex flex-col">
        {/* Header */}
        <div className="p-8 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900 tracking-tight font-primary">Manual Adjustment</h2>
            <p className="text-zinc-500 text-sm mt-1">Directly modify stock levels with auditing.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-200 rounded-xl transition-colors text-zinc-400">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-2xl flex items-center gap-3 text-sm font-medium">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          )}

          <div className="space-y-4">
             <SearchableSelect 
                label="Select Item"
                options={medicines}
                value={formData.medicine_id}
                onChange={(val) => setFormData(prev => ({...prev, medicine_id: String(val)}))}
                placeholder="Select drug to adjust"
             />

             <SearchableSelect 
                label="Branch"
                options={branches}
                value={formData.branch_id}
                onChange={(val) => setFormData(prev => ({...prev, branch_id: String(val)}))}
                placeholder="Select branch"
             />

             <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">New Absolute Quantity</label>
                <div className="relative">
                   <Edit3 className="absolute left-4 top-3 w-4 h-4 text-zinc-400" />
                   <input 
                     required type="number" name="quantity" value={formData.quantity}
                     onChange={(e) => setFormData(prev => ({...prev, quantity: e.target.value}))}
                     placeholder="Set final stock level"
                     className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 pl-10 pr-4 text-sm font-bold focus:ring-4 focus:ring-primary/10 outline-none transition-all font-primary"
                   />
                </div>
             </div>

             <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Reason for Adjustment</label>
                <div className="relative">
                   <MessageSquare className="absolute left-4 top-3 w-4 h-4 text-zinc-400" />
                   <textarea 
                     required name="reason" value={formData.reason}
                     onChange={(e) => setFormData(prev => ({...prev, reason: e.target.value}))}
                     placeholder="e.g. Damage, Expired, Inventory Count"
                     rows={3}
                     className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 pl-10 pr-4 text-sm font-medium focus:ring-4 focus:ring-primary/10 outline-none transition-all resize-none"
                   />
                </div>
             </div>
          </div>
        </form>

        <div className="p-8 border-t border-zinc-100 flex gap-4 bg-zinc-50/50 justify-end">
          <button onClick={onClose} className="px-8 py-3 rounded-2xl text-sm font-bold text-zinc-500 hover:bg-zinc-200 transition-all">
            Cancel
          </button>
          <button 
            onClick={handleSubmit} disabled={loading}
            className="px-10 py-3 bg-primary text-white rounded-2xl text-sm font-bold shadow-xl shadow-primary/20 hover:opacity-95 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Apply Update
          </button>
        </div>
      </div>
    </div>
  );
}
