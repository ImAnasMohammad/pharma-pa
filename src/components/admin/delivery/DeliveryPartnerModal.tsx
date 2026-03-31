"use client";

import { useState, useEffect } from "react";
import { X, Save, AlertCircle, Loader2, Truck, Key, Lock, CheckCircle2 } from "lucide-react";

interface DeliveryPartner {
  id?: number;
  name: string;
  api_key?: string;
  api_secret?: string;
  is_active: boolean;
}

interface DeliveryPartnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: DeliveryPartner | null;
}

export default function DeliveryPartnerModal({ isOpen, onClose, onSuccess, initialData }: DeliveryPartnerModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<DeliveryPartner>({
    name: "",
    api_key: "",
    api_secret: "",
    is_active: true
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name ?? "",
        api_key: initialData.api_key ?? "",
        api_secret: initialData.api_secret ?? "",
        is_active: initialData.is_active ?? true
      });
    } else {
      setFormData({
        name: "",
        api_key: "",
        api_secret: "",
        is_active: true
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const url = initialData?.id 
        ? `/api/delivery-partners/${initialData.id}` 
        : "/api/delivery-partners";
      const method = initialData?.id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to save delivery partner");

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const finalValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData(prev => ({ ...prev, [name]: finalValue }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-all animate-in fade-in duration-200">
      <div className="bg-white rounded-[2.5rem] w-full max-w-xl max-h-[90vh] overflow-hidden shadow-2xl border border-zinc-100 flex flex-col scale-in-center animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-8 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
          <div>
             <h2 className="text-2xl font-bold text-zinc-900 tracking-tight font-primary">
               {initialData ? "Update Carrier" : "Connect New Carrier"}
             </h2>
             <p className="text-zinc-500 text-sm mt-1">
               Configure logistics endpoints and API credentials.
             </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-zinc-200 rounded-xl transition-colors text-zinc-400 hover:text-zinc-900"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl flex items-center gap-3 text-sm font-medium">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="space-y-6">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Carrier Name *</label>
              <div className="relative">
                <Truck className="absolute left-4 top-3.5 w-4 h-4 text-zinc-400" />
                <input 
                  required name="name" value={formData.name} onChange={handleChange}
                  placeholder="e.g., FedEx, DHL, Local Courier"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">API Client Key</label>
                <div className="relative">
                  <Key className="absolute left-4 top-3.5 w-4 h-4 text-zinc-400" />
                  <input 
                    name="api_key" value={formData.api_key || ""} onChange={handleChange}
                    placeholder="Enter key..."
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">API Secret / Token</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 w-4 h-4 text-zinc-400" />
                  <input 
                    name="api_secret" type="password" value={formData.api_secret || ""} onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
               <input 
                 type="checkbox" 
                 name="is_active" 
                 id="is_active"
                 checked={formData.is_active} 
                 onChange={handleChange}
                 className="w-5 h-5 rounded-lg border-zinc-300 text-primary focus:ring-primary/10 transition-all cursor-pointer"
               />
               <label htmlFor="is_active" className="text-sm font-bold text-zinc-700 cursor-pointer select-none">
                  Activate this partner immediately
               </label>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-8 border-t border-zinc-100 flex gap-4 bg-zinc-50/50 justify-end mt-auto">
          <button 
            type="button" onClick={onClose}
            className="px-8 py-3 rounded-2xl text-sm font-bold text-zinc-500 hover:bg-zinc-200 transition-all font-primary"
          >
            Discard
          </button>
          <button 
            onClick={handleSubmit} disabled={loading}
            className="px-10 py-3 bg-primary text-white rounded-2xl text-sm font-bold shadow-xl hover:opacity-95 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50 font-primary"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
            {initialData ? "Update Integration" : "Connect Partner"}
          </button>
        </div>
      </div>
    </div>
  );
}
