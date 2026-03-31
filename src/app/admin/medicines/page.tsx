"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Search, Filter, MoreHorizontal, Loader2, Package } from "lucide-react";
import { useSession } from "next-auth/react";
import MedicineModal from "@/components/medicines/MedicineModal";

export default function ManageMedicines() {
  const { data: session } = useSession();
  const userRole = (session?.user as any)?.role;
  const isEmployee = userRole === "Employee";

  const [medicines, setMedicines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    categoryId: "all",
    prescriptionRequired: "all"
  });
  const [categories, setCategories] = useState<any[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<any>(null);
  const [activeMenuId, setActiveMenuId] = useState<number | null>(null);

  const fetchFilters = useCallback(async () => {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      const flattened: any[] = [];
      const traverse = (nodes: any[]) => {
        nodes.forEach(node => {
          flattened.push({ id: node.id, name: node.name });
          if (node.children?.length > 0) traverse(node.children);
        });
      };
      if (Array.isArray(data)) traverse(data);
      setCategories(flattened);
    } catch (err) {
      console.error("Failed to load categories:", err);
    }
  }, []);

  const fetchMedicines = useCallback(async () => {
    try {
      setLoading(true);
      let url = `/api/medicines?search=${searchTerm}`;
      if (filters.categoryId !== "all") url += `&categoryId=${filters.categoryId}`;
      if (filters.prescriptionRequired !== "all") url += `&prescriptionRequired=${filters.prescriptionRequired === 'yes'}`;
      
      const res = await fetch(url);
      const data = await res.json();
      setMedicines(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch medicines:", error);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filters]);

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this medicine? This action cannot be undone.")) return;
    try {
      const res = await fetch(`/api/medicines/${id}`, { method: 'DELETE' });
      if (res.ok) fetchMedicines();
      else alert("Failed to delete medicine");
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  useEffect(() => {
    fetchFilters();
  }, [fetchFilters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMedicines();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchMedicines]);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Medicine Master</h1>
          <p className="text-zinc-500 text-sm mt-1">Manage global medicine inventory and pricing.</p>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-2xl font-bold text-sm hover:opacity-95 transition-all shadow-xl shadow-primary/10 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Add Medicine
        </button>
      </div>

      <div className="glass rounded-[2.5rem] border border-zinc-100 overflow-hidden bg-white/50 backdrop-blur-xl">
        <div className="p-8 border-b border-zinc-100 space-y-4">
            <div className="flex flex-wrap gap-4 items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-4 top-3 w-4 h-4 text-zinc-400" />
                <input 
                  type="text" 
                  placeholder="Search by name, generic, or barcode..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-2.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                />
              </div>
              <div className="flex gap-2">
                 <button 
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center gap-2 px-5 py-2.5 border rounded-2xl text-sm font-bold transition-all ${showFilters ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50'}`}
                 >
                   <Filter className="w-4 h-4" /> 
                   {showFilters ? 'Hide Filters' : 'Filters'}
                   {(filters.categoryId !== 'all' || filters.prescriptionRequired !== 'all') && (
                     <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
                   )}
                 </button>
              </div>
            </div>

            {showFilters && (
              <div className="flex flex-wrap gap-4 p-6 bg-zinc-50/50 rounded-3xl border border-zinc-100 animate-in slide-in-from-top-2 duration-300">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Category</label>
                  <select 
                    value={filters.categoryId}
                    onChange={(e) => setFilters(prev => ({ ...prev, categoryId: e.target.value }))}
                    className="w-full bg-white border border-zinc-200 rounded-xl py-2 px-4 text-xs font-bold text-zinc-600 outline-none focus:ring-4 focus:ring-primary/10"
                  >
                    <option value="all">All Categories</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Prescription</label>
                  <select 
                    value={filters.prescriptionRequired}
                    onChange={(e) => setFilters(prev => ({ ...prev, prescriptionRequired: e.target.value }))}
                    className="w-full bg-white border border-zinc-200 rounded-xl py-2 px-4 text-xs font-bold text-zinc-600 outline-none focus:ring-4 focus:ring-primary/10"
                  >
                    <option value="all">Any Type</option>
                    <option value="yes">Prescription Required</option>
                    <option value="no">Over the Counter</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button 
                    onClick={() => setFilters({ categoryId: 'all', prescriptionRequired: 'all' })}
                    className="px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  >
                    Reset All
                  </button>
                </div>
              </div>
            )}
        </div>

        <div className="min-h-[400px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-20 gap-4">
               <Loader2 className="w-10 h-10 text-primary animate-spin" />
               <p className="text-sm font-bold text-zinc-400 uppercase tracking-widest">Updating Master Catalogue...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50/50">
                    <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100 text-left">Medicine Information</th>
                    <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Brand / Origin</th>
                    <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Economics</th>
                    <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100 text-right">Settings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {medicines.map((med) => (
                    <tr key={med.id} className="hover:bg-zinc-50/70 transition-colors group">
                       <td className="p-6">
                         <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-zinc-50 rounded-2xl flex items-center justify-center group-hover:bg-primary/5 transition-colors overflow-hidden border border-zinc-100">
                               {med.image_url ? (
                                 <img 
                                   src={med.image_url} 
                                   alt={med.name} 
                                   className="w-full h-full object-cover" 
                                 />
                               ) : (
                                 <Package className="w-6 h-6 text-zinc-400 group-hover:text-primary transition-colors" />
                               )}
                            </div>
                            <div>
                               <p className="font-extrabold text-zinc-900 leading-none mb-1 text-base">{med.name}</p>
                               <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold text-primary italic">{med.generic_name}</span>
                                  <span className="text-[10px] font-bold text-zinc-300">•</span>
                                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{med.dosage_form} {med.strength}</span>
                               </div>
                            </div>
                         </div>
                       </td>
                       <td className="p-6">
                         <div>
                            <p className="text-sm font-bold text-zinc-700 leading-none mb-1">{med.brand} <span className="text-[10px] text-zinc-300 font-normal">({med.manufacturer})</span></p>
                            <div className="flex items-center gap-3">
                               <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">SKU: {med.sku || 'N/A'}</span>
                               <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">Barcode: {med.barcode || 'N/A'}</span>
                            </div>
                         </div>
                       </td>
                      <td className="p-6">
                        <div>
                           <p className="text-lg font-black text-zinc-900 leading-none mb-1">${parseFloat(med.price).toFixed(2)}</p>
                           {med.prescription_required ? (
                             <span className="text-[9px] font-black uppercase text-red-500 bg-red-50 px-2 py-0.5 rounded border border-red-100">Prescription Req</span>
                           ) : (
                             <span className="text-[9px] font-black uppercase text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-100">Over Counter</span>
                           )}
                        </div>
                      </td>
                      <td className="p-6 text-right">
                        <div className="relative">
                          <button 
                            onClick={() => setActiveMenuId(activeMenuId === med.id ? null : med.id)}
                            className="p-3 hover:bg-zinc-100 rounded-2xl transition-all text-zinc-300 hover:text-zinc-600 focus:text-zinc-600 focus:bg-zinc-100 outline-none"
                          >
                            <MoreHorizontal className="w-6 h-6" />
                          </button>
                          
                          {activeMenuId === med.id && !isEmployee && (
                            <div className="absolute right-0 mt-2 w-40 bg-white rounded-2xl shadow-2xl border border-zinc-100 z-50 overflow-hidden animate-in fade-in zoom-in duration-200">
                              <button 
                                onClick={() => {
                                  setEditingMedicine(med);
                                  setIsModalOpen(true);
                                  setActiveMenuId(null);
                                }}
                                className="w-full text-left px-4 py-3 text-sm font-bold text-zinc-600 hover:bg-zinc-50 transition-colors flex items-center gap-2 border-b border-zinc-50"
                              >
                                Edit Details
                              </button>
                              <button 
                                onClick={() => {
                                  handleDelete(med.id);
                                  setActiveMenuId(null);
                                }}
                                className="w-full text-left px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-50 transition-colors flex items-center gap-2"
                              >
                                Delete Record
                              </button>
                            </div>
                          )}
                          
                          {activeMenuId === med.id && isEmployee && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-zinc-100 z-50 p-4 animate-in fade-in zoom-in duration-200">
                               <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest text-center leading-relaxed">
                                 Action Restricted
                                 <br/>
                                 <span className="text-zinc-300 font-normal normal-case">Contact admin to edit or delete records.</span>
                               </p>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {medicines.length === 0 && (
                <div className="p-20 text-center">
                   <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-100 shadow-inner">
                      <Package className="w-8 h-8 text-zinc-300" />
                   </div>
                   <p className="text-zinc-900 font-bold text-lg tracking-tight">No medicines found</p>
                   <p className="text-sm text-zinc-400 max-w-xs mx-auto mt-1 italic font-medium">Your global catalogue is currently empty. Start by adding your first medication.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <MedicineModal 
        isOpen={isModalOpen} 
        medicine={editingMedicine}
        onClose={() => {
          setIsModalOpen(false);
          setEditingMedicine(null);
        }} 
        onSuccess={fetchMedicines} 
      />
    </div>
  );
}
