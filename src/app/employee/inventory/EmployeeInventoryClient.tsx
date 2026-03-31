"use client";

import { useState, useMemo } from "react";
import { 
  Search, 
  AlertCircle,
  Package,
  Loader2,
  CheckCircle2,
  XCircle
} from "lucide-react";
import { useRouter } from "next/navigation";
import ReceiveStockModal from "@/components/inventory/ReceiveStockModal";

interface EmployeeInventoryClientProps {
  initialInventory: any[];
  branches: { id: number; name: string }[];
  medicines: { id: number; name: string }[];
  currentBranchId: number;
}

export default function EmployeeInventoryClient({ 
  initialInventory, 
  branches, 
  medicines,
  currentBranchId
}: EmployeeInventoryClientProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [isReceiveOpen, setIsReceiveOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Sorting & Filtering State
  const [sortBy, setSortBy] = useState<"name" | "quantity">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [statusFilter, setStatusFilter] = useState<"all" | "available" | "low" | "out">("all");

  const filteredAndSortedInventory = useMemo(() => {
    let result = initialInventory.filter(item => 
      item.medicine_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.generic_name && item.generic_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.sku && item.sku.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // Apply Status Filter
    if (statusFilter !== "all") {
      result = result.filter(item => {
        if (statusFilter === "out") return item.quantity === 0;
        if (statusFilter === "low") return item.quantity > 0 && item.quantity < 10;
        if (statusFilter === "available") return item.quantity >= 10;
        return true;
      });
    }

    // Apply Sorting
    result.sort((a, b) => {
      if (sortBy === "name") {
        return sortOrder === "asc" 
          ? a.medicine_name.localeCompare(b.medicine_name) 
          : b.medicine_name.localeCompare(a.medicine_name);
      } else {
        return sortOrder === "asc" 
          ? a.quantity - b.quantity 
          : b.quantity - a.quantity;
      }
    });

    return result;
  }, [initialInventory, searchTerm, sortBy, sortOrder, statusFilter]);

  const handleRefresh = () => {
    setLoading(true);
    router.refresh();
    setTimeout(() => setLoading(false), 1000);
  };

  const toggleSort = (key: "name" | "quantity") => {
    if (sortBy === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(key);
      setSortOrder("asc");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Branch Inventory</h1>
          <p className="text-zinc-500 text-sm mt-1">Real-time stock levels for your current location.</p>
        </div>
        <div className="flex gap-3">
           <button 
             onClick={() => setIsReceiveOpen(true)}
             className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:opacity-90 transition-all active:scale-95 shadow-lg shadow-primary/20"
           >
              <Package className="w-4 h-4" />
              Receive Shipment
           </button>
        </div>
      </div>

      <div className="glass rounded-[2rem] border border-zinc-100 overflow-hidden">
        <div className="p-6 border-b border-zinc-100 bg-zinc-50/50 flex flex-wrap gap-4 items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Search medicine name or generic..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-zinc-200 rounded-xl py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-medical-blue/20 outline-none font-medium"
              />
            </div>
            <div className="flex items-center gap-2">
               <div className="flex bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-sm">
                 <button 
                   onClick={() => toggleSort("name")}
                   className={`px-4 py-2 text-xs font-bold transition-all ${sortBy === "name" ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:bg-zinc-50'}`}
                 >
                   Alphabetical {sortBy === "name" && (sortOrder === "asc" ? "↑" : "↓")}
                 </button>
                 <button 
                   onClick={() => toggleSort("quantity")}
                   className={`px-4 py-2 text-xs font-bold transition-all border-l border-zinc-100 ${sortBy === "quantity" ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:bg-zinc-50'}`}
                 >
                   Stock Level {sortBy === "quantity" && (sortOrder === "asc" ? "↑" : "↓")}
                 </button>
               </div>

               <select 
                 value={statusFilter}
                 onChange={(e: any) => setStatusFilter(e.target.value)}
                 className="bg-white border border-zinc-200 rounded-xl px-4 py-2 text-xs font-bold text-zinc-600 outline-none focus:ring-2 focus:ring-primary/10 shadow-sm appearance-none cursor-pointer hover:bg-zinc-50 transition-all font-primary"
               >
                  <option value="all">All Status</option>
                  <option value="available">Available</option>
                  <option value="low">Low Stock</option>
                  <option value="out">Out of Stock</option>
               </select>
            </div>
        </div>

        <div className="relative">
          {loading && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          )}
          
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-50/50 border-b border-zinc-100 text-zinc-400">
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest">Medicine</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-center">Batch Status</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-right">Stock Level</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredAndSortedInventory.length > 0 ? filteredAndSortedInventory.map((item: any) => (
                <tr key={item.id} className="hover:bg-zinc-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-zinc-900 leading-none mb-1">{item.medicine_name}</span>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">SKU: {item.sku || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                     <div className="flex justify-center">
                       <span className="px-2.5 py-1 bg-zinc-100 text-zinc-600 rounded-lg text-[9px] font-black uppercase tracking-widest border border-zinc-200/50">
                          Active
                       </span>
                     </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                     <span className={`text-base font-black ${item.quantity < 10 ? 'text-orange-600' : 'text-zinc-900'}`}>
                       {item.quantity.toLocaleString()}
                     </span>
                     <span className="text-[10px] font-bold text-zinc-400 ml-1.5 uppercase tracking-widest">Units</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                     {item.quantity === 0 ? (
                       <span className="inline-flex items-center gap-1.5 text-[10px] font-black text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100 uppercase tracking-widest">
                          <XCircle className="w-3.5 h-3.5" /> Out of Stock
                       </span>
                     ) : item.quantity < 10 ? (
                       <span className="inline-flex items-center gap-1.5 text-[10px] font-black text-orange-600 bg-orange-50 px-3 py-1 rounded-full border border-orange-100 animate-pulse uppercase tracking-widest">
                          <AlertCircle className="w-3.5 h-3.5" /> Low Stock
                       </span>
                     ) : (
                       <span className="inline-flex items-center gap-1.5 text-[10px] font-black text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-100 uppercase tracking-widest">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Available
                       </span>
                     )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center text-zinc-400">
                     <div className="flex flex-col items-center gap-3">
                        <Package className="w-12 h-12 text-zinc-100" />
                        <p className="font-medium">No inventory records found.</p>
                        <button 
                          onClick={handleRefresh}
                          className="text-primary font-bold text-sm hover:underline"
                        >
                          Sync with Master Database
                        </button>
                     </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-6 border-t border-zinc-100 text-center bg-zinc-50/50">
            <button className="text-xs font-bold text-primary hover:underline uppercase tracking-widest">View Depleted Stock Items</button>
        </div>
      </div>

      <ReceiveStockModal 
        isOpen={isReceiveOpen}
        onClose={() => setIsReceiveOpen(false)}
        onSuccess={handleRefresh}
        branches={branches}
        medicines={medicines}
      />
    </div>
  );
}
