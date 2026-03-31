"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { 
  Truck, 
  ShieldCheck, 
  Plus, 
  Search, 
  Settings,
  ExternalLink,
  Zap,
  Loader2,
  Trash2,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import DeliveryPartnerModal from "@/components/admin/delivery/DeliveryPartnerModal";

interface DeliveryPartner {
  id: number;
  name: string;
  api_key?: string;
  api_secret?: string;
  is_active: boolean;
  shipment_count?: number;
}

export default function ManageDeliveries() {
  const { data: session } = useSession();
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<DeliveryPartner | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const canManage = (session?.user as any)?.role === 'Admin' || (session?.user as any)?.role === 'Manager';
  const isAdmin = (session?.user as any)?.role === 'Admin';

  const fetchPartners = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/delivery-partners?includeInactive=true");
      const data = await res.json();
      if (Array.isArray(data)) {
        setPartners(data);
      }
    } catch (error) {
      console.error("Failed to fetch delivery partners:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPartners();
  }, [fetchPartners]);

  const handleAdd = () => {
    setSelectedPartner(null);
    setIsModalOpen(true);
  };

  const handleEdit = (partner: DeliveryPartner) => {
    setSelectedPartner(partner);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to remove this delivery partner? This may affect active shipments.")) return;
    
    setActionLoading(id);
    try {
      const res = await fetch(`/api/delivery-partners/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPartners(prev => prev.filter(p => p.id !== id));
      } else {
        const result = await res.json();
        alert(result.error || "Failed to delete partner");
      }
    } catch (error) {
      console.error("Delete failed:", error);
    } finally {
      setActionLoading(null);
    }
  };

  const toggleStatus = async (partner: DeliveryPartner) => {
    setActionLoading(partner.id);
    try {
      const res = await fetch(`/api/delivery-partners/${partner.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !partner.is_active })
      });
      if (res.ok) {
        setPartners(prev => prev.map(p => p.id === partner.id ? { ...p, is_active: !partner.is_active } : p));
      }
    } catch (error) {
      console.error("Toggle status failed:", error);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredPartners = partners.filter(partner => 
    partner.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight font-primary">Logistics Network</h1>
          <p className="text-zinc-500 text-sm mt-1">Configure and manage third-party delivery services and API integrations.</p>
        </div>
        
        {canManage && (
          <button 
            onClick={handleAdd}
            className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-2xl text-sm font-bold hover:opacity-90 transition-all shadow-lg active:scale-95 font-primary"
          >
            <Plus className="w-4 h-4" />
            Connect Partner
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Active Partners</p>
          <h3 className="text-2xl font-bold text-zinc-900">{partners.filter(p => p.is_active).length}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">API Status</p>
          <h3 className="text-2xl font-bold text-zinc-900">Synchronized</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Fleet Reach</p>
          <h3 className="text-2xl font-bold text-zinc-900">Nationwide</h3>
        </div>
        <div className="bg-primary p-6 rounded-3xl shadow-lg border border-primary">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Reliability</p>
          <h3 className="text-2xl font-bold text-white">99.8%</h3>
        </div>
      </div>

      <div className="glass rounded-[2.5rem] border border-zinc-100 overflow-hidden bg-white/50 backdrop-blur-xl transition-all shadow-sm">
        <div className="p-8 border-b border-zinc-100 flex flex-wrap gap-4 items-center justify-between">
           <div className="relative flex-1 max-w-md">
             <Search className="absolute left-4 top-3 w-4 h-4 text-zinc-400" />
             <input 
               type="text" 
               placeholder="Search partners by name..." 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-2.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
             />
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 p-8 gap-6">
          {loading ? (
             <div className="col-span-full py-20 text-center text-zinc-400 italic">
                <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-primary/40" />
                Initializing logistics bridge...
             </div>
          ) : filteredPartners.map((partner) => (
            <div key={partner.id} className={`bg-white border rounded-[2.5rem] p-8 transition-all group relative overflow-hidden ${partner.is_active ? 'border-zinc-100 shadow-sm' : 'border-zinc-200 opacity-60 grayscale'}`}>
              <div className="flex justify-between items-start mb-8 relative z-10">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${partner.is_active ? 'bg-zinc-50 text-zinc-400 group-hover:bg-primary/10 group-hover:text-primary' : 'bg-transparent text-zinc-300'}`}>
                  <Truck className="w-7 h-7" />
                </div>
                <div className="flex gap-2">
                   {canManage && (
                     <button 
                       onClick={() => handleEdit(partner)}
                       className="p-2.5 rounded-xl border border-zinc-100 hover:bg-zinc-50 transition-all text-zinc-400 hover:text-zinc-900"
                     >
                        <Settings className="w-4 h-4" />
                     </button>
                   )}
                   {isAdmin && (
                      <button 
                        onClick={() => handleDelete(partner.id)}
                        disabled={actionLoading === partner.id}
                        className="p-2.5 rounded-xl border border-zinc-100 hover:bg-red-50 transition-all text-zinc-400 hover:text-red-600 disabled:opacity-50"
                      >
                         {actionLoading === partner.id ? <Loader2 className="w-4 h-4 animate-spin text-red-500" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                   )}
                </div>
              </div>
              
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-zinc-900 mb-1 font-primary tracking-tight">{partner.name}</h3>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-6">ID: LOG-{partner.id}</p>
              </div>
              
              <div className="space-y-4 relative z-10">
                 <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${partner.is_active ? 'bg-green-50' : 'bg-zinc-50'}`}>
                       <ShieldCheck className={`w-4 h-4 ${partner.is_active ? 'text-green-600' : 'text-zinc-400'}`} />
                    </div>
                    <div>
                       <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none">Status</p>
                       <p className={`text-xs font-bold ${partner.is_active ? 'text-green-600' : 'text-zinc-400'}`}>
                         {partner.is_active ? 'Verified Partner' : 'Account Suspended'}
                       </p>
                    </div>
                 </div>
                 
                 <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${partner.is_active && partner.api_key ? 'bg-primary/10' : 'bg-zinc-50'}`}>
                       <Zap className={`w-4 h-4 ${partner.is_active && partner.api_key ? 'text-primary' : 'text-zinc-400'}`} />
                    </div>
                    <div>
                       <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none">Integration</p>
                       <p className={`text-xs font-bold uppercase ${partner.is_active && partner.api_key ? 'text-zinc-900' : 'text-zinc-400'}`}>
                         {partner.api_key ? 'Webhooks Active' : 'Manual Dispatch'}
                       </p>
                    </div>
                 </div>
              </div>

              <div className="mt-8 pt-6 border-t border-zinc-50 flex items-center justify-between relative z-10">
                 <button 
                  onClick={() => toggleStatus(partner)}
                  disabled={actionLoading === partner.id}
                  className={`flex items-center gap-2 group/status px-3 py-1.5 rounded-xl transition-all ${partner.is_active ? 'bg-green-50 text-green-700 hover:bg-green-100' : 'bg-red-50 text-red-700 hover:bg-red-100'}`}
                 >
                    <div className={`w-2 h-2 rounded-full ${partner.is_active ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">
                      {partner.is_active ? 'Live' : 'Offline'}
                    </span>
                 </button>
                 
                 {canManage && (
                   <button className="text-[10px] font-bold text-primary uppercase tracking-widest hover:underline">
                      View Logs
                   </button>
                 )}
              </div>

              {/* Decorative background accent */}
              <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full blur-3xl transition-all duration-700 ${partner.is_active ? 'bg-primary/5 group-hover:bg-primary/10' : 'bg-transparent'}`} />
            </div>
          ))}
          
          {canManage && (
            <div 
              onClick={handleAdd}
              className="border-2 border-dashed border-zinc-100 rounded-[2.5rem] p-8 flex flex-col items-center justify-center text-center gap-4 hover:border-primary/20 hover:bg-primary/5 transition-all cursor-pointer group/add min-h-[320px]"
            >
               <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center group-hover/add:bg-primary transition-all shadow-sm">
                  <Plus className="w-8 h-8 text-zinc-300 group-hover/add:text-white" />
               </div>
               <div>
                  <p className="text-base font-bold text-zinc-500 group-hover/add:text-zinc-800 transition-colors font-primary">Integrate New Carrier</p>
                  <p className="text-[10px] text-zinc-400 mt-1 uppercase font-bold tracking-widest group-hover/add:text-zinc-500 transition-colors">API Ready System</p>
               </div>
            </div>
          )}
        </div>

        {!loading && partners.length > 0 && filteredPartners.length === 0 && (
          <div className="p-20 text-center">
             <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-zinc-100 shadow-inner">
                <Search className="w-10 h-10 text-zinc-200" />
             </div>
             <p className="text-zinc-900 font-bold text-xl font-primary">No logistical matches</p>
             <p className="text-sm text-zinc-400 mt-2 italic max-w-xs mx-auto">"{searchQuery}" doesn't correspond to any connected delivery partners.</p>
             <button 
               onClick={() => setSearchQuery("")}
               className="mt-8 text-primary font-bold text-xs uppercase tracking-widest hover:underline"
             >
               Clear Network Filter
             </button>
          </div>
        )}
      </div>

      <DeliveryPartnerModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchPartners}
        initialData={selectedPartner}
      />
    </div>
  );
}
