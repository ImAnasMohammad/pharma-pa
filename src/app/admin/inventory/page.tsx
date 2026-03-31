"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { 
  Search, 
  ArrowUpRight, 
  AlertTriangle,
  Building2,
  Package,
  Plus,
  Loader2,
  MoreHorizontal,
  Truck
} from "lucide-react";
import ReceiveStockModal from "@/components/inventory/ReceiveStockModal";
import InventoryAdjustmentModal from "@/components/inventory/InventoryAdjustmentModal";

export default function AdminInventory() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const searchParams = useSearchParams();
  const initialBranchId = searchParams.get("branchId") || "all";
  const [selectedBranchId, setSelectedBranchId] = useState<string>(initialBranchId);
  
  const [isReceiveOpen, setIsReceiveOpen] = useState(false);
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);

  const [isCriticalOnly, setIsCriticalOnly] = useState(false);
  
  const fetchMetadata = async () => {
    try {
      const [branchRes, medRes] = await Promise.all([
        fetch("/api/branches"),
        fetch("/api/medicines")
      ]);
      
      const [branchData, medData] = await Promise.all([
        branchRes.json(),
        medRes.json()
      ]);

      setBranches(Array.isArray(branchData) ? branchData : []);
      setMedicines(Array.isArray(medData) ? medData : []);
    } catch (error) {
      console.error("Failed to fetch metadata");
    }
  };

  const fetchInventory = useCallback(async () => {
    try {
      setLoading(true);
      const invRes = await fetch(`/api/inventory?branchId=${selectedBranchId}`);
      const invData = await invRes.json();
      setInventory(Array.isArray(invData) ? invData : []);
    } catch (error) {
      console.error("Failed to fetch inventory data");
    } finally {
      setLoading(false);
    }
  }, [selectedBranchId]);

  useEffect(() => {
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = (item.medicine_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.sku?.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCritical = isCriticalOnly ? (item.quantity < 50) : true;
    return matchesSearch && matchesCritical;
  });

  const lowStockCount = inventory.filter(s => s.quantity < 50 && s.quantity > 0).length;
  const totalValuation = inventory.reduce((acc, curr) => acc + (curr.quantity * 25), 0);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Location Stocks</h1>
          <p className="text-zinc-500 text-sm mt-1">Global view of medicine quantities and stock alerts across the pharmacy network.</p>
        </div>
        
        <div className="flex gap-3">
           <button 
             onClick={() => setIsReceiveOpen(true)}
             className="flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-2xl text-sm font-bold hover:opacity-90 transition-all shadow-lg active:scale-95 shadow-primary/10"
           >
             <Truck className="w-5 h-5 text-zinc-400" />
             Receive Shipment
           </button>
           <button 
             onClick={() => setIsAdjustOpen(true)}
             className="flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-2xl text-sm font-bold hover:opacity-95 transition-all shadow-lg active:scale-95 shadow-primary/20"
           >
             <Plus className="w-5 h-5" />
             Manual Adjustment
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Total Stock Records</p>
          <h3 className="text-2xl font-bold text-zinc-900">{inventory.length}</h3>
        </div>
        <div className="bg-orange-50 p-6 rounded-3xl border border-orange-100 shadow-sm">
          <p className="text-[10px] font-bold text-orange-600 uppercase tracking-widest mb-1">Low Stock Alerts</p>
          <h3 className="text-2xl font-bold text-orange-700">{lowStockCount}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Movement Index</p>
          <div className="flex items-center gap-1.5 text-green-600 font-bold">
             <ArrowUpRight className="w-4 h-4" />
             <span className="text-2xl text-zinc-900">+8.2%</span>
          </div>
        </div>
        <div className="bg-primary p-6 rounded-3xl shadow-lg border border-primary">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Inventory Valuation</p>
          <h3 className="text-2xl font-bold text-white">${(totalValuation / 1000).toFixed(1)}K</h3>
        </div>
      </div>

      <div className="glass rounded-[2.5rem] border border-zinc-100 overflow-hidden bg-white/50 backdrop-blur-xl">
        <div className="p-8 border-b border-zinc-100 flex flex-wrap gap-4 items-center justify-between">
           <div className="relative flex-1 max-w-md">
             <Search className="absolute left-4 top-3 w-4 h-4 text-zinc-400" />
             <input 
               type="text" 
               placeholder="Search stock by item name or SKU..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-2.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
             />
           </div>
           
           <div className="flex gap-2">
             <select 
               value={selectedBranchId}
               onChange={(e) => setSelectedBranchId(e.target.value)}
               className="bg-white border border-zinc-200 rounded-2xl px-5 py-2.5 text-sm font-bold text-zinc-600 outline-none focus:ring-4 focus:ring-primary/10 appearance-none min-w-[180px]"
             >
                <option value="all">All Branches</option>
                {branches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
             </select>
             <button 
               onClick={() => setIsCriticalOnly(!isCriticalOnly)}
               className={`flex items-center gap-2 px-5 py-2.5 border rounded-2xl text-sm font-bold transition-all ${isCriticalOnly ? 'bg-orange-500 text-white border-orange-500 shadow-lg shadow-orange-200' : 'bg-white border-zinc-200 text-zinc-600 shadow-sm'}`}
             >
                <AlertTriangle className={`w-4 h-4 ${isCriticalOnly ? 'text-white' : 'text-orange-500'}`} /> Critical Only
             </button>
           </div>
        </div>

        <div className="min-h-[400px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-20 gap-4">
               <Loader2 className="w-10 h-10 text-primary animate-spin" />
               <p className="text-sm font-bold text-zinc-400 uppercase tracking-widest italic leading-loose">Synchronizing Network Inventory...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50/50">
                    <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Medicine Details</th>
                    <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Location</th>
                    <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100 text-center">In Stock</th>
                    <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Status</th>
                    <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredInventory.map((stock: any) => (
                    <tr key={`${stock.medicine_id}-${stock.branch_id}`} className="hover:bg-zinc-50/50 transition-colors group">
                      <td className="p-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white border border-zinc-100 rounded-2xl flex items-center justify-center text-zinc-400 group-hover:bg-primary/5 group-hover:text-primary transition-all">
                            <Package className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="font-extrabold text-zinc-900 leading-none mb-1 text-sm">{stock.medicine_name}</p>
                            <p className="text-[10px] font-bold text-zinc-400 tracking-widest uppercase">SKU: {stock.sku || 'N/A'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-6">
                         <div className="flex items-center gap-2">
                           <Building2 className="w-3.5 h-3.5 text-zinc-400" />
                           <span className="text-xs font-bold text-zinc-600">{stock.branch_name}</span>
                         </div>
                      </td>
                      <td className="p-6 text-center">
                        <span className={`text-base font-black ${stock.quantity < 50 ? 'text-orange-600' : 'text-zinc-900'}`}>
                          {stock.quantity.toLocaleString()}
                        </span>
                      </td>
                      <td className="p-6">
                        <div className="flex items-center gap-2">
                           {stock.quantity === 0 ? (
                             <span className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-red-100">
                               Out of Stock
                             </span>
                           ) : stock.quantity < 50 ? (
                             <span className="px-3 py-1 bg-orange-50 text-orange-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-orange-100 animate-pulse">
                               Low Stock
                             </span>
                           ) : (
                             <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-green-100">
                               Satisfactory
                             </span>
                           )}
                        </div>
                      </td>
                      <td className="p-6 text-right">
                        <button className="p-2.5 hover:bg-zinc-100 rounded-xl transition-all text-zinc-300 hover:text-zinc-600">
                          <MoreHorizontal className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredInventory.length === 0 && (
                <div className="p-20 text-center">
                   <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-100">
                      <Package className="w-8 h-8 text-zinc-200" />
                   </div>
                   <p className="text-zinc-900 font-bold text-lg">No stock data found</p>
                   <p className="text-sm text-zinc-400 mt-1 italic">Try adjusting your filters or search terms.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ReceiveStockModal 
        isOpen={isReceiveOpen}
        onClose={() => setIsReceiveOpen(false)}
        onSuccess={fetchInventory}
        branches={branches.map(b => ({id: b.id, name: b.name}))}
        medicines={medicines.map(m => ({id: m.id, name: m.name}))}
      />

      <InventoryAdjustmentModal 
        isOpen={isAdjustOpen}
        onClose={() => setIsAdjustOpen(false)}
        onSuccess={fetchInventory}
        branches={branches.map(b => ({id: b.id, name: b.name}))}
        medicines={medicines.map(m => ({id: m.id, name: m.name}))}
      />
    </div>
  );
}
