"use client";

import { useState, useMemo } from "react";
import { 
  ClipboardList, 
  Search, 
  Filter, 
  Truck, 
  Clock, 
  ChevronRight, 
  Plus, 
  Loader2, 
  AlertCircle,
  CheckCircle2,
  XCircle,
  ShoppingCart
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import CreateOrderModal from "@/components/orders/CreateOrderModal";

interface EmployeeOrdersClientProps {
  initialOrders: any[];
  branchId: number;
  inventory: any[];
  currentUserId: number;
}

export default function EmployeeOrdersClient({ initialOrders, branchId, inventory, currentUserId }: EmployeeOrdersClientProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [showOnlyMine, setShowOnlyMine] = useState(false);

  const filteredOrders = useMemo(() => {
    return initialOrders.filter(order => {
      const matchesSearch = order.id.toString().includes(searchTerm) || 
                            order.customer_name?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || order.status === statusFilter;
      const matchesUser = !showOnlyMine || Number(order.created_by) === Number(currentUserId);
      return matchesSearch && matchesStatus && matchesUser;
    });
  }, [initialOrders, searchTerm, statusFilter, showOnlyMine, currentUserId]);

  const handleUpdateStatus = async (orderId: number, status: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        router.refresh();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to update order");
      }
    } catch (err) {
      console.error("Update status error:", err);
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    pending: initialOrders.filter(o => o.status === 'pending').length,
    processing: initialOrders.filter(o => o.status === 'processing').length,
    shipped: initialOrders.filter(o => o.status === 'shipped').length,
    completed: initialOrders.filter(o => o.status === 'completed').length,
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight font-primary">Order Terminal</h1>
          <p className="text-zinc-500 text-sm mt-1">Process terminal assignments and create walk-in transactions.</p>
        </div>
        <div className="flex gap-3">
           <button 
             onClick={() => setIsCreateOpen(true)}
             className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-2xl font-bold text-sm hover:opacity-95 transition-all shadow-xl shadow-primary/20 active:scale-95"
           >
              <Plus className="w-5 h-5" />
              New Order
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <StatusCard label="Pending" count={stats.pending} color="text-orange-500" bgColor="bg-orange-50" />
         <StatusCard label="Processing" count={stats.processing} color="text-blue-500" bgColor="bg-blue-50" />
         <StatusCard label="In Transit" count={stats.shipped} color="text-purple-500" bgColor="bg-purple-50" />
         <StatusCard label="Completed" count={stats.completed} color="text-green-500" bgColor="bg-green-50" />
      </div>

      <div className="glass rounded-[2rem] border border-zinc-100 overflow-hidden bg-white/50 backdrop-blur-xl">
        <div className="p-6 border-b border-zinc-100 flex flex-wrap gap-4 items-center justify-between bg-zinc-50/30">
           <div className="relative flex-1 max-w-md">
             <Search className="absolute left-4 top-3 w-4 h-4 text-zinc-400" />
             <input 
               type="text" 
               placeholder="Search Order ID or Customer..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full bg-white border border-zinc-200 rounded-xl py-2.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none font-medium"
             />
           </div>
           
           <div className="flex gap-2 items-center">
              <label className="flex items-center gap-2 px-4 py-2 bg-white border border-zinc-200 rounded-xl cursor-pointer hover:bg-zinc-50 transition-all select-none">
                 <input 
                   type="checkbox"
                   className="sr-only peer"
                   checked={showOnlyMine}
                   onChange={(e) => setShowOnlyMine(e.target.checked)}
                 />
                 <div className="w-8 h-4 bg-zinc-200 rounded-full relative peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:w-3 after:h-3 after:rounded-full after:transition-all peer-checked:after:translate-x-4"></div>
                 <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">My Orders</span>
              </label>

              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white border border-zinc-200 rounded-xl px-4 py-2 text-xs font-bold text-zinc-600 outline-none focus:ring-4 focus:ring-primary/10 shadow-sm transition-all"
              >
                 <option value="all">All Status</option>
                 <option value="pending">Pending</option>
                 <option value="processing">Processing</option>
                 <option value="shipped">Shipped</option>
                 <option value="completed">Completed</option>
              </select>
           </div>
        </div>

        <div className="relative overflow-hidden min-h-[400px]">
           {loading && (
             <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] z-10 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
             </div>
           )}

           <div className="divide-y divide-zinc-100">
              {filteredOrders.length > 0 ? filteredOrders.map((order) => (
                <div key={order.id} className="p-6 hover:bg-zinc-50/50 transition-all flex flex-wrap items-center justify-between gap-6 group">
                   <Link 
                     href={`/employee/orders/${order.id}`}
                     className="flex items-center gap-6 flex-1 min-w-[300px] hover:opacity-80 transition-opacity cursor-pointer"
                   >
                      <div className="w-14 h-14 bg-white rounded-[1.25rem] border border-zinc-100 flex items-center justify-center text-zinc-300 shadow-sm group-hover:border-primary/20 group-hover:bg-primary/5 group-hover:text-primary transition-all">
                         <ClipboardList className="w-7 h-7" />
                      </div>
                      <div>
                         <div className="flex items-center gap-3 mb-1.5">
                            <span className="font-extrabold text-zinc-900 leading-none text-base">#ORD-{order.id}</span>
                            <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border shadow-sm ${
                              order.status === 'pending' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                              order.status === 'completed' ? 'bg-green-50 text-green-600 border-green-100' :
                              order.status === 'processing' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                              order.status === 'shipped' ? 'bg-purple-50 text-purple-600 border-purple-100' :
                              'bg-zinc-100 text-zinc-500 border-zinc-200'
                            }`}>
                              {order.status}
                            </span>
                         </div>
                         <div className="flex items-center gap-3 text-xs text-zinc-400 font-medium">
                            <div className="flex items-center gap-1.5">
                               <Clock className="w-3.5 h-3.5" />
                               <span>{format(new Date(order.created_at), 'dd/MM/yyyy')}</span>
                            </div>
                            <span className="text-zinc-200">•</span>
                            <span className="font-bold text-zinc-500 uppercase tracking-widest text-[10px]">{order.order_type} Sale</span>
                         </div>
                      </div>
                   </Link>

                   <div className="flex items-center gap-10">
                      <div className="text-right">
                         <p className="text-lg font-black text-zinc-900 tracking-tight">₹{order.total_amount.toLocaleString()}</p>
                         <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">{order.customer_name || 'Walk-in Guest'}</p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                         <select 
                           value={order.status}
                           onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                           className="bg-white border border-zinc-200 rounded-xl px-3 py-2 text-[10px] font-black uppercase tracking-widest text-zinc-600 outline-none focus:ring-4 focus:ring-primary/10 shadow-sm transition-all hover:bg-zinc-50 cursor-pointer"
                         >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                         </select>
                      </div>
                   </div>
                </div>
              )) : (
                <div className="py-24 text-center">
                   <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-zinc-100 shadow-inner">
                      <ShoppingCart className="w-10 h-10 text-zinc-200" />
                   </div>
                   <h3 className="text-xl font-bold text-zinc-900 tracking-tight">No orders found</h3>
                   <p className="text-sm text-zinc-400 max-w-xs mx-auto mt-2 italic font-medium leading-relaxed">No transactions matching your criteria are currently recorded for this branch terminal.</p>
                </div>
              )}
           </div>
        </div>
      </div>

      <CreateOrderModal 
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => router.refresh()}
        branchId={branchId}
        inventory={inventory}
      />
    </div>
  );
}

function StatusCard({ label, count, color, bgColor }: any) {
  return (
    <div className={`p-6 rounded-[2rem] border border-zinc-100 bg-white shadow-sm flex flex-col justify-between transition-all hover:shadow-md group`}>
       <span className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] mb-4">{label}</span>
       <div className="flex items-end justify-between">
          <h4 className={`text-4xl font-black tracking-tighter ${color}`}>{count}</h4>
          <div className={`w-10 h-10 rounded-2xl ${bgColor} flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity`}>
             <ClipboardList className={`w-5 h-5 ${color}`} />
          </div>
       </div>
    </div>
  );
}
