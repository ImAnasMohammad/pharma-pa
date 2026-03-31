"use client";

import { Home, Briefcase, MapPin, Edit2, Trash2, CheckCircle2 } from "lucide-react";

interface Address {
  id: number;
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

export default function AddressCard({ 
  address, 
  isSelected, 
  onSelect, 
  onEdit, 
  onDelete 
}: { 
  address: Address, 
  isSelected: boolean, 
  onSelect: () => void,
  onEdit: () => void,
  onDelete: () => void
}) {
  const Icon = address.address_type === 'home' ? Home : address.address_type === 'office' ? Briefcase : MapPin;

  return (
    <div 
      onClick={onSelect}
      className={`relative p-5 lg:p-6 rounded-3xl border transition-all cursor-pointer group flex items-center gap-6 bg-white ${
        isSelected 
          ? "border-medical-blue shadow-xl shadow-medical-blue/10 bg-medical-blue/[0.02]" 
          : "border-zinc-100 hover:border-zinc-200 hover:bg-zinc-50/50"
      }`}
    >
      <div className={`w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center transition-all ${
        isSelected ? "bg-medical-blue text-white" : "bg-zinc-50 text-zinc-400 group-hover:bg-zinc-100"
      }`}>
        <Icon className="w-5 h-5" />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-1">
          <h3 className="font-bold text-zinc-900 truncate">{address.name}</h3>
          {address.is_default && (
            <span className="text-[8px] font-black uppercase tracking-widest text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded-full">Default</span>
          )}
        </div>
        <p className="text-sm text-zinc-500 line-clamp-1">
          {address.line1}, {address.line2 ? `${address.line2}, ` : ""}{address.city}, {address.state} - {address.pincode}
        </p>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="hidden sm:flex flex-col items-end mr-4">
           <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Contact</span>
           <span className="text-sm font-bold text-zinc-900">{address.phone}</span>
        </div>
        
        <button 
          onClick={(e) => { e.stopPropagation(); onEdit(); }}
          className="p-3 text-zinc-300 hover:text-medical-blue hover:bg-medical-blue/5 rounded-full transition-all"
        >
          <Edit2 className="w-4 h-4" />
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-3 text-zinc-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
        
        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ml-2 transition-all ${
          isSelected ? "bg-medical-blue border-medical-blue text-white scale-110" : "border-zinc-200"
        }`}>
          {isSelected && <CheckCircle2 className="w-4 h-4" />}
        </div>
      </div>
    </div>
  );
}
