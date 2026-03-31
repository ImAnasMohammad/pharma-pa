"use client";

import { useState } from "react";
import { X } from "lucide-react";

interface Address {
  id?: number;
  name: string;
  phone: string;
  email?: string;
  line1: string;
  line2?: string;
  city: string;
  district?: string;
  state: string;
  pincode: string;
  address_type: 'home' | 'office' | 'other';
  is_default: boolean;
}

export default function AddressForm({ 
  initialData, 
  onSave, 
  onCancel 
}: { 
  initialData?: Address, 
  onSave: (data: any) => void, 
  onCancel: () => void 
}) {
  const [formData, setFormData] = useState<Address>(initialData || {
    name: "",
    phone: "",
    email: "",
    line1: "",
    line2: "",
    city: "",
    district: "",
    state: "",
    pincode: "",
    address_type: 'home',
    is_default: false
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-zinc-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="p-8 lg:p-10 border-b border-zinc-100 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-serif text-zinc-900">{initialData ? 'Edit Address' : 'New Shipping Address'}</h2>
            <p className="text-[10px] font-black text-medical-blue uppercase tracking-widest mt-1">Precise Delivery Information</p>
          </div>
          <button onClick={onCancel} className="w-12 h-12 rounded-full hover:bg-zinc-50 flex items-center justify-center transition-colors">
            <X className="w-6 h-6 text-zinc-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 lg:p-10 max-h-[70vh] overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">Recipient Name</label>
              <input 
                required
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Full Legal Name" 
                className="w-full bg-zinc-50 border-none px-6 py-4 rounded-2xl focus:ring-2 focus:ring-medical-blue transition-all font-bold text-zinc-900" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">Contact Number</label>
              <input 
                required
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                placeholder="Mobile Number" 
                className="w-full bg-zinc-50 border-none px-6 py-4 rounded-2xl focus:ring-2 focus:ring-medical-blue transition-all font-bold text-zinc-900" 
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">Email Address (Optional)</label>
              <input 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="For delivery updates" 
                className="w-full bg-zinc-50 border-none px-6 py-4 rounded-2xl focus:ring-2 focus:ring-medical-blue transition-all font-bold text-zinc-900" 
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">Address line 1</label>
              <input 
                required
                value={formData.line1}
                onChange={(e) => setFormData({...formData, line1: e.target.value})}
                placeholder="House / Flat No., Street, Area" 
                className="w-full bg-zinc-50 border-none px-6 py-4 rounded-2xl focus:ring-2 focus:ring-medical-blue transition-all font-bold text-zinc-900" 
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">Address line 2</label>
              <input 
                value={formData.line2}
                onChange={(e) => setFormData({...formData, line2: e.target.value})}
                placeholder="Landmark / Locality" 
                className="w-full bg-zinc-50 border-none px-6 py-4 rounded-2xl focus:ring-2 focus:ring-medical-blue transition-all font-bold text-zinc-900" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">Town / City</label>
              <input 
                required
                value={formData.city}
                onChange={(e) => setFormData({...formData, city: e.target.value})}
                className="w-full bg-zinc-50 border-none px-6 py-4 rounded-2xl focus:ring-2 focus:ring-medical-blue transition-all font-bold text-zinc-900" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">District</label>
              <input 
                value={formData.district}
                onChange={(e) => setFormData({...formData, district: e.target.value})}
                className="w-full bg-zinc-50 border-none px-6 py-4 rounded-2xl focus:ring-2 focus:ring-medical-blue transition-all font-bold text-zinc-900" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">State</label>
              <input 
                required
                value={formData.state}
                onChange={(e) => setFormData({...formData, state: e.target.value})}
                className="w-full bg-zinc-50 border-none px-6 py-4 rounded-2xl focus:ring-2 focus:ring-medical-blue transition-all font-bold text-zinc-900" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">Pincode</label>
              <input 
                required
                value={formData.pincode}
                onChange={(e) => setFormData({...formData, pincode: e.target.value})}
                className="w-full bg-zinc-50 border-none px-6 py-4 rounded-2xl focus:ring-2 focus:ring-medical-blue transition-all font-bold text-zinc-900" 
              />
            </div>
            <div className="md:col-span-2 py-4">
              <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1 block mb-4">Address Type</label>
              <div className="flex gap-4">
                {['home', 'office', 'other'].map(type => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFormData({...formData, address_type: type as any})}
                    className={`flex-1 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest border-2 transition-all ${
                      formData.address_type === type 
                        ? "border-medical-blue bg-medical-blue/5 text-medical-blue shadow-lg shadow-medical-blue/10" 
                        : "border-zinc-100 bg-white text-zinc-400 hover:border-zinc-200"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
            <div className="md:col-span-2 pt-2">
               <label className="flex items-center gap-3 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={formData.is_default}
                    onChange={(e) => setFormData({...formData, is_default: e.target.checked})}
                    className="w-5 h-5 rounded-lg border-zinc-200 text-medical-blue focus:ring-medical-blue"
                  />
                  <span className="text-sm font-bold text-zinc-700 group-hover:text-zinc-900 transition-colors">Set as my default shipping address</span>
               </label>
            </div>
          </div>

          <div className="mt-12 flex gap-4">
            <button 
              type="submit"
              className="flex-1 bg-medical-blue text-white py-5 rounded-full font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-medical-blue/20 hover:bg-medical-blue/90 transition-all active:scale-95"
            >
              Secure Address Detail
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
