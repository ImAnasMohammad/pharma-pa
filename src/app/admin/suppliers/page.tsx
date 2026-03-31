"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { 
  Building2, 
  User, 
  Phone, 
  MapPin, 
  Plus, 
  Search, 
  Filter, 
  Edit2,
  Trash2,
  Box,
  Loader2
} from "lucide-react";
import SupplierModal from "@/components/admin/suppliers/SupplierModal";

interface Supplier {
  id: number;
  name: string;
  contact_person: string;
  phone: string;
  address: string;
}

export default function ManageSuppliers() {
  const { data: session } = useSession();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  
  // Permission Check
  const canManage = (session?.user as any)?.role === 'Admin' || (session?.user as any)?.role === 'Manager';
  const isAdmin = (session?.user as any)?.role === 'Admin';

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/suppliers");
      const data = await res.json();
      if (Array.isArray(data)) {
        setSuppliers(data);
      }
    } catch (error) {
      console.error("Failed to fetch suppliers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleAdd = () => {
    setSelectedSupplier(null);
    setIsModalOpen(true);
  };

  const handleEdit = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this supplier? This action cannot be undone.")) return;
    
    setActionLoading(id);
    try {
      const res = await fetch(`/api/suppliers/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSuppliers(prev => prev.filter(s => s.id !== id));
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete supplier");
      }
    } catch (error) {
      console.error("Delete failed:", error);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredSuppliers = suppliers.filter(supplier => {
    const name = supplier.name?.toLowerCase() || "";
    const contact = supplier.contact_person?.toLowerCase() || "";
    const phone = supplier.phone || "";
    const query = searchQuery.toLowerCase();
    
    return name.includes(query) || contact.includes(query) || phone.includes(query);
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight font-primary">Supply Chain</h1>
          <p className="text-zinc-500 text-sm mt-1">Manage wholesale suppliers, manufacturers, and procurement contacts.</p>
        </div>
        
        {canManage && (
          <button 
            onClick={handleAdd}
            className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-2xl text-sm font-bold hover:opacity-90 transition-all shadow-lg active:scale-95 font-primary"
          >
            <Plus className="w-4 h-4" />
            Add Supplier
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Total Providers</p>
          <h3 className="text-2xl font-bold text-zinc-900">{suppliers.length}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Active Contracts</p>
          <h3 className="text-2xl font-bold text-zinc-900">National</h3>
        </div>
        <div className="bg-primary p-6 rounded-3xl shadow-lg border border-primary">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Reliability Index</p>
          <h3 className="text-2xl font-bold text-white">Verified</h3>
        </div>
      </div>

      <div className="glass rounded-[2.5rem] border border-zinc-100 overflow-hidden bg-white/50 backdrop-blur-xl transition-all shadow-sm">
        <div className="p-8 border-b border-zinc-100 flex flex-wrap gap-4 items-center justify-between">
           <div className="relative flex-1 max-w-md">
             <Search className="absolute left-4 top-3 w-4 h-4 text-zinc-400" />
             <input 
               type="text" 
               placeholder="Search by supplier name or contact..." 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-2.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
             />
           </div>
           <button className="flex items-center gap-2 px-5 py-2.5 border border-zinc-200 rounded-2xl text-sm font-bold text-zinc-600 hover:bg-white transition-all font-primary">
              <Filter className="w-4 h-4" /> Filters
           </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/50">
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100 italic">Supplier Identity</th>
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100 italic">Contact Person</th>
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100 italic">Location</th>
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100 text-right italic">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-zinc-400 italic">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                    Syncing supply chain data...
                  </td>
                </tr>
              ) : filteredSuppliers.map((supplier) => (
                <tr key={supplier.id} className="hover:bg-zinc-50/50 transition-colors group">
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-zinc-900 leading-none mb-1">{supplier.name}</p>
                        <p className="text-[10px] font-bold text-zinc-400 tracking-widest uppercase">ID: SPL-{supplier.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm font-bold text-zinc-700">
                        <User className="w-3.5 h-3.5 text-zinc-400" />
                        {supplier.contact_person}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium">
                        <Phone className="w-3.5 h-3.5 text-zinc-400" />
                        {supplier.phone}
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex items-start gap-2 max-w-xs">
                      <MapPin className="w-4 h-4 text-zinc-400 mt-0.5" />
                      <p className="text-sm text-zinc-500 leading-relaxed">{supplier.address}</p>
                    </div>
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <button className="px-4 py-2 bg-primary text-white rounded-xl text-[10px] font-extrabold uppercase tracking-widest hover:opacity-90 transition-all opacity-0 group-hover:opacity-100 shadow-lg active:scale-95">
                        Purchase Order
                      </button>
                      
                      {canManage && (
                        <button 
                          onClick={() => handleEdit(supplier)}
                          className="p-2.5 rounded-xl hover:bg-zinc-100 text-zinc-400 hover:text-blue-600 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}
                      
                      {isAdmin && (
                        <button 
                          onClick={() => handleDelete(supplier.id)}
                          disabled={actionLoading === supplier.id}
                          className="p-2.5 rounded-xl hover:bg-red-50 text-zinc-400 hover:text-red-600 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50"
                        >
                          {actionLoading === supplier.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {!loading && suppliers.length === 0 && (
            <div className="p-20 text-center">
              <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-100">
                <Box className="w-8 h-8 text-zinc-300" />
              </div>
              <p className="text-zinc-900 font-bold text-lg">No suppliers found.</p>
              <p className="text-sm text-zinc-400 mt-1 italic leading-relaxed">Your procurement network is currently empty.<br/>Add your first wholesale partner to begin sourcing.</p>
              {canManage && (
                <button 
                  onClick={handleAdd}
                  className="mt-8 px-8 py-3 bg-primary text-white rounded-2xl text-sm font-bold hover:opacity-90 transition-all shadow-xl active:scale-95"
                >
                  Add Your First Supplier
                </button>
              )}
            </div>
          )}

          {!loading && suppliers.length > 0 && filteredSuppliers.length === 0 && (
            <div className="p-20 text-center">
               <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-100">
                  <Search className="w-8 h-8 text-zinc-200" />
               </div>
               <p className="text-zinc-900 font-bold text-lg">No matches found for "{searchQuery}"</p>
               <p className="text-sm text-zinc-400 mt-1 italic">Try adjusting your search criteria or clearing certain keywords.</p>
               <button 
                 onClick={() => setSearchQuery("")}
                 className="mt-6 text-primary font-bold text-xs uppercase tracking-widest hover:underline"
               >
                 Clear Search Results
               </button>
            </div>
          )}
        </div>
      </div>

      <SupplierModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchSuppliers}
        initialData={selectedSupplier}
      />
    </div>
  );
}
