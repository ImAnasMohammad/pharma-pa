"use client";

import { useState, useEffect } from "react";
import { X, Save, AlertCircle, Loader2, Package, Calendar, Truck } from "lucide-react";
import SearchableSelect from "@/components/ui/SearchableSelect";

interface ReceiveStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  branches: { id: number; name: string }[];
  medicines: { id: number; name: string }[];
}

export default function ReceiveStockModal({ isOpen, onClose, onSuccess, branches, medicines }: ReceiveStockModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    medicine_id: "",
    branch_id: "",
    supplier_id: "",
    batch_number: "",
    quantity: "",
    expiry_date: "",
    purchase_price: ""
  });

  useEffect(() => {
    if (isOpen) {
      fetchSuppliers();
      // Auto-select branch if only one is available (Employee Role)
      if (branches.length === 1) {
        setFormData(prev => ({ ...prev, branch_id: String(branches[0].id) }));
      }
    }
  }, [isOpen, branches]);

  const fetchSuppliers = async () => {
    try {
      const res = await fetch("/api/suppliers");
      const data = await res.json();
      const supplierList = data.map((s: any) => ({ id: s.id, name: s.name }));
      setSuppliers(supplierList);
      
      // Auto-select first supplier if available
      if (supplierList.length > 0) {
        setFormData(prev => ({ ...prev, supplier_id: String(supplierList[0].id) }));
      }
    } catch (err) {
      console.error("Failed to fetch suppliers");
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Date Validation
      const selectedDate = new Date(formData.expiry_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (!formData.expiry_date || isNaN(selectedDate.getTime())) {
        throw new Error("Please select a valid expiry date.");
      }

      if (selectedDate <= today) {
        if (!confirm("The selected expiry date is today or in the past. Are you sure you want to proceed?")) {
          setLoading(false);
          return;
        }
      }

      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "RECEIVE",
          data: {
            medicine_id: parseInt(formData.medicine_id),
            branch_id: parseInt(formData.branch_id),
            supplier_id: parseInt(formData.supplier_id),
            batch_number: formData.batch_number,
            quantity: parseInt(formData.quantity),
            expiry_date: formData.expiry_date,
            purchase_price: parseFloat(formData.purchase_price)
          }
        })
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to receive stock");

      onSuccess();
      onClose();
      setFormData({
        medicine_id: "", branch_id: "", supplier_id: "",
        batch_number: "", quantity: "", expiry_date: "", purchase_price: ""
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2.5rem] w-full max-w-xl overflow-hidden shadow-2xl border border-zinc-100 flex flex-col">
        {/* Header */}
        <div className="p-8 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900 tracking-tight font-primary">Receive Shipment</h2>
            <p className="text-zinc-500 text-sm mt-1">Record new stock arrival and batch details.</p>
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

          <div className="grid grid-cols-2 gap-4">
             <div className="col-span-2">
                <SearchableSelect 
                  label="Select Medicine"
                  options={medicines}
                  value={formData.medicine_id}
                  onChange={(val) => setFormData(prev => ({...prev, medicine_id: String(val)}))}
                  placeholder="Which drug arrived?"
                />
             </div>
             
             {branches.length > 1 && (
               <SearchableSelect 
                  label="Target Branch"
                  options={branches}
                  value={formData.branch_id}
                  onChange={(val) => setFormData(prev => ({...prev, branch_id: String(val)}))}
                  placeholder="Select branch"
               />
             )}

             <SearchableSelect 
                label="Supplier"
                options={suppliers}
                value={formData.supplier_id}
                onChange={(val) => setFormData(prev => ({...prev, supplier_id: String(val)}))}
                placeholder="Select supplier"
             />

             <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Batch Number</label>
                <div className="relative">
                   <Package className="absolute left-4 top-3 w-4 h-4 text-zinc-400" />
                   <input 
                     required name="batch_number" value={formData.batch_number}
                     onChange={(e) => setFormData(prev => ({...prev, batch_number: e.target.value}))}
                     placeholder="B-2024-X"
                     className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 pl-10 pr-4 text-sm font-bold focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                   />
                </div>
             </div>

             <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Quantity</label>
                <input 
                  required type="number" name="quantity" value={formData.quantity}
                  onChange={(e) => setFormData(prev => ({...prev, quantity: e.target.value}))}
                  placeholder="Total units"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 px-4 text-sm font-bold focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                />
             </div>

             <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Expiry Date</label>
                <div className="relative">
                   <Calendar className="absolute left-4 top-3 w-4 h-4 text-zinc-400" />
                   <input 
                     required type="date" name="expiry_date" value={formData.expiry_date}
                     onChange={(e) => setFormData(prev => ({...prev, expiry_date: e.target.value}))}
                     className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 pl-10 pr-4 text-sm font-bold focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                   />
                </div>
             </div>

             <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Purchase Price</label>
                <input 
                  required type="number" step="0.01" value={formData.purchase_price}
                  onChange={(e) => setFormData(prev => ({...prev, purchase_price: e.target.value}))}
                  placeholder="Cost per unit"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 px-4 text-sm font-bold focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                />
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
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Truck className="w-5 h-5" />}
            Confirm Receipt
          </button>
        </div>
      </div>
    </div>
  );
}
