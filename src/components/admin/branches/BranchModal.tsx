"use client";

import { useState, useEffect } from "react";
import { X, Save, AlertCircle, Loader2, Building2, MapPin, Phone } from "lucide-react";

interface Branch {
  id?: number;
  name: string;
  address: string;
  phone: string;
  city: string;
  state: string;
}

interface BranchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: Branch | null;
}

export default function BranchModal({ isOpen, onClose, onSuccess, initialData }: BranchModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<Branch>({
    name: "",
    address: "",
    phone: "",
    city: "",
    state: ""
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name ?? "",
        address: initialData.address ?? "",
        phone: initialData.phone ?? "",
        city: initialData.city ?? "",
        state: initialData.state ?? ""
      });
    } else {
      setFormData({
        name: "",
        address: "",
        phone: "",
        city: "",
        state: ""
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
        ? `/api/branches/${initialData.id}` 
        : "/api/branches";
      const method = initialData?.id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to save branch");

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-all animate-in fade-in duration-200">
      <div className="bg-white rounded-[2.5rem] w-full max-w-xl max-h-[90vh] overflow-hidden shadow-2xl border border-zinc-100 flex flex-col scale-in-center animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-8 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900 tracking-tight font-primary">
              {initialData ? "Update Branch" : "Add New Branch"}
            </h2>
            <p className="text-zinc-500 text-sm mt-1">
              Configure physical pharmacy locations and contact details.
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
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Branch Name *</label>
              <div className="relative">
                <Building2 className="absolute left-4 top-3.5 w-4 h-4 text-zinc-400" />
                <input 
                  required name="name" value={formData.name ?? ""} onChange={handleChange}
                  placeholder="e.g., Downtown Pharmacy"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Physical Address *</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-3.5 w-4 h-4 text-zinc-400" />
                <textarea 
                  required name="address" value={formData.address ?? ""} onChange={handleChange}
                  placeholder="Street address, building, floor..."
                  rows={2}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium resize-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">City *</label>
                <input 
                  required name="city" value={formData.city ?? ""} onChange={handleChange}
                  placeholder="City"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 px-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">State *</label>
                <input 
                  required name="state" value={formData.state ?? ""} onChange={handleChange}
                  placeholder="State/Province"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 px-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Phone Number *</label>
              <div className="relative">
                <Phone className="absolute left-4 top-3.5 w-4 h-4 text-zinc-400" />
                <input 
                  required name="phone" value={formData.phone ?? ""} onChange={handleChange}
                  placeholder="+1 (555) 000-0000"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                />
              </div>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-8 border-t border-zinc-100 flex gap-4 bg-zinc-50/50 justify-end">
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
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {initialData ? "Update Branch" : "Save Branch"}
          </button>
        </div>
      </div>
    </div>
  );
}
