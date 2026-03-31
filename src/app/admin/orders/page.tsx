"use client";

import { useState, useEffect } from "react";
import { 
  ShoppingBag, 
  Search, 
  Filter, 
  MoreHorizontal,
  ChevronRight,
  TrendingUp,
  Package,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  Loader2
} from "lucide-react";
import { useSession } from "next-auth/react";
import Link from 'next/link';

export default function AdminOrders() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [branchFilter, setBranchFilter] = useState<string>("all");

  useEffect(() => {
    if (session?.user) {
      const user = session.user as any;
      if (user.role === 'Employee') {
        setBranchFilter(String(user.branchId));
      } else {
        fetchBranches();
      }
    }
  }, [session]);

  const fetchBranches = async () => {
    try {
      const res = await fetch("/api/branches");
      const data = await res.json();
      setBranches(Array.isArray(data) ? data : []);
    } catch (error) {
       console.error("Failed to fetch branches");
    }
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/orders");
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId: number, status: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchOrders();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to update status");
      }
    } catch (error) {
      console.error("Order update error:", error);
    }
  };

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.id.toString().includes(searchTerm) || 
                          o.customer_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBranch = branchFilter === "all" || String(o.branch_id) === branchFilter;
    return matchesSearch && matchesBranch;
  });

  const isManageable = (order: any) => {
    const user = session?.user as any;
    if (!user) return false;
    if (user.role === 'Admin' || user.role === 'Manager') return true;
    return user.role === 'Employee' && order.branch_id === user.branchId;
  };

  if (loading && orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-20 gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-sm font-bold text-zinc-400 uppercase tracking-widest italic">Synchronizing Global Orders...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex justify-between items-end gap-10">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight font-primary">Global Orders</h1>
          <p className="text-zinc-500 text-sm mt-1">Monitor and manage all pharmacy network transactions across branches.</p>
        </div>
        
        <div className="flex gap-3">
           {session?.user && (session.user as any).role === 'Admin' && (
             <select 
               value={branchFilter}
               onChange={(e) => setBranchFilter(e.target.value)}
               className="bg-white border border-zinc-200 rounded-2xl px-5 py-2.5 text-sm font-bold text-zinc-600 outline-none focus:ring-4 focus:ring-primary/10 shadow-sm min-w-[150px]"
             >
                <option value="all">All Branches</option>
                {branches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
             </select>
           )}
           <div className="relative flex-1 min-w-[300px]">
              <Search className="absolute left-4 top-3.5 w-4 h-4 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Search by Order ID, Customer, or Branch..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-zinc-200 rounded-2xl py-3 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all shadow-sm font-medium"
              />
            </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-zinc-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-50/50 border-b border-zinc-100">
                <th className="px-8 py-5 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Order Details</th>
                <th className="px-8 py-5 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Customer Entity</th>
                <th className="px-8 py-5 text-[10px] font-bold text-zinc-400 uppercase tracking-widest text-center">Branch</th>
                <th className="px-8 py-5 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Economics</th>
                <th className="px-8 py-5 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Operational Status</th>
                <th className="px-8 py-5 text-[10px] font-bold text-zinc-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-zinc-50/50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="font-black text-zinc-900 text-sm">#ORD-{order.id}</span>
                      <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-tighter mt-0.5">{order.order_type} Sale</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-bold text-zinc-500">
                         {order.customer_name?.charAt(0) || 'G'}
                      </div>
                      <span className="text-sm font-bold text-zinc-700">{order.customer_name || 'Guest User'}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-100 rounded-full text-[10px] font-bold text-zinc-500 uppercase">
                       <MapPin className="w-3 h-3 text-primary" />
                       {order.branch_name || 'Main Branch'}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="font-black text-zinc-900">₹ {order.total_amount.toLocaleString()}</span>
                  </td>
                  <td className="px-8 py-5">
                     <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm ${
                          order.status === 'completed' ? 'bg-green-50 text-green-600 border border-green-100' :
                          order.status === 'pending' ? 'bg-orange-50 text-orange-600 border border-orange-100' :
                          order.status === 'processing' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                          order.status === 'shipped' ? 'bg-purple-50 text-purple-600 border border-purple-100' :
                          order.status === 'cancelled' ? 'bg-red-50 text-red-600 border border-red-100' :
                          'bg-zinc-100 text-zinc-500 border border-zinc-200'
                        }`}>
                          {order.status}
                        </span>
                     </div>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex justify-end gap-2">
                      {isManageable(order) ? (
                        <select 
                          value={order.status}
                          onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                          className="bg-white border border-zinc-200 rounded-xl px-3 py-1.5 text-[10px] font-bold text-zinc-600 outline-none focus:ring-4 focus:ring-primary/10 shadow-sm transition-all"
                        >
                           <option value="pending">Pending</option>
                           <option value="processing">Processing</option>
                           <option value="shipped">Shipped</option>
                           <option value="completed">Completed</option>
                           <option value="cancelled">Cancelled</option>
                        </select>
                      ) : (
                        <Link 
                          href={`/admin/orders/${order.id}`}
                          className="p-2 hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600 rounded-xl transition-all shadow-sm border border-transparent hover:border-zinc-200"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredOrders.length === 0 && (
            <div className="p-24 text-center">
               <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-zinc-100 shadow-inner">
                  <ShoppingBag className="w-10 h-10 text-zinc-200" />
               </div>
               <h3 className="text-xl font-bold text-zinc-900 tracking-tight">Vault Empty</h3>
               <p className="text-sm text-zinc-400 max-w-xs mx-auto mt-2 italic font-medium leading-relaxed">No transactions matching your search criteria were found in our global ledger.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
