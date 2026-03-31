"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { 
  Users, 
  ShoppingCart, 
  Search, 
  Filter,
  BadgeCheck,
  Mail,
  UserCircle,
  Loader2,
  Phone,
  Calendar,
  Zap,
  ShoppingBag,
  Lock,
  Unlock,
  ShieldAlert
} from "lucide-react";

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  created_at: string;
  is_active: boolean;
  walkin_count: number;
  online_count: number;
  last_order: string | null;
}

export default function ManageCustomers() {
  const { data: session } = useSession();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/customers");
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (error) {
      console.error("Failed to fetch customer data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleToggleStatus = async (customer: Customer) => {
    try {
      const res = await fetch(`/api/users/${customer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !customer.is_active })
      });
      
      if (res.ok) {
        setCustomers(prev => prev.map(c => 
          c.id === customer.id ? { ...c, is_active: !customer.is_active } : c
        ));
      } else {
        const result = await res.json();
        alert(result.error || "Failed to update status");
      }
    } catch (error) {
      console.error("Toggle customer status failed:", error);
    }
  };

  const filteredCustomers = customers.filter(customer => 
    customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (customer.phone && customer.phone.includes(searchQuery))
  );

  const totalWalkin = customers.reduce((acc, c) => acc + c.walkin_count, 0);
  const totalOnline = customers.reduce((acc, c) => acc + c.online_count, 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight font-primary">Customer Network</h1>
          <p className="text-zinc-500 text-sm mt-1">Directory of all ecommerce shoppers and store-billed walk-in customers.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm transition-all hover:border-primary/20 group">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1 group-hover:text-primary transition-colors">Total Accounts</p>
          <h3 className="text-2xl font-bold text-zinc-900">{customers.length}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm transition-all hover:border-blue-500/20 group">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1 group-hover:text-blue-500 transition-colors">Walk-in Visits</p>
          <h3 className="text-2xl font-bold text-zinc-900">{totalWalkin}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm transition-all hover:border-orange-500/20 group">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1 group-hover:text-orange-500 transition-colors">Ecommerce Orders</p>
          <h3 className="text-2xl font-bold text-zinc-900">{totalOnline}</h3>
        </div>
        <div className="bg-primary p-6 rounded-3xl shadow-lg border border-primary relative overflow-hidden">
          <Zap className="absolute right-[-10px] top-[-10px] w-24 h-24 text-white/10 rotate-12" />
          <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest mb-1">Engagement</p>
          <h3 className="text-2xl font-bold text-white">High Value</h3>
        </div>
      </div>

      <div className="glass rounded-[2.5rem] border border-zinc-100 overflow-hidden bg-white/50 backdrop-blur-xl shadow-sm">
        <div className="p-8 border-b border-zinc-100 flex flex-wrap gap-4 items-center justify-between">
           <div className="relative flex-1 max-w-md">
             <Search className="absolute left-4 top-3 w-4 h-4 text-zinc-400" />
             <input 
               type="text" 
               placeholder="Search customers by name, email or phone..." 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-2.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
             />
           </div>
           <button className="flex items-center gap-2 px-5 py-2.5 border border-zinc-200 rounded-2xl text-sm font-bold text-zinc-600 hover:bg-white transition-all font-primary shadow-sm active:scale-95">
              <Filter className="w-4 h-4" /> All Users
           </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/50">
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Customer Identity</th>
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Purchase History</th>
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Last Activity</th>
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-20 text-center">
                    <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary/20 mb-4" />
                    <p className="text-zinc-400 font-primary italic">Loading customer profiles...</p>
                  </td>
                </tr>
              ) : filteredCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-zinc-50/50 transition-colors group">
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white border border-zinc-100 rounded-2xl flex items-center justify-center text-zinc-400 shadow-sm overflow-hidden group-hover:border-primary/20 transition-all">
                        <UserCircle className="w-7 h-7" />
                      </div>
                      <div>
                        <p className="font-bold text-zinc-900 mb-0.5 font-primary">{customer.name}</p>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-[11px] text-zinc-500 font-bold">
                            <Mail className="w-3 h-3 text-primary/40" />
                            {customer.email}
                          </div>
                          {!customer.is_active && (
                            <div className="flex items-center gap-1.5 text-[10px] text-red-500 font-bold uppercase tracking-tight mt-0.5">
                              <ShieldAlert className="w-3 h-3" />
                              Blocked Access
                            </div>
                          )}
                          {customer.phone && (
                            <div className="flex items-center gap-2 text-[11px] text-zinc-500 font-bold">
                              <Phone className="w-3 h-3 text-primary/40" />
                              {customer.phone}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex gap-4">
                       <div className="flex flex-col">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">Online</span>
                          <span className="text-sm font-bold text-zinc-900">{customer.online_count}</span>
                       </div>
                       <div className="flex flex-col">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">Billed</span>
                          <span className="text-sm font-bold text-zinc-900">{customer.walkin_count}</span>
                       </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-zinc-300" />
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-zinc-900">
                          {customer.last_order ? new Date(customer.last_order).toLocaleDateString() : 'No orders yet'}
                        </span>
                        <span className="text-[10px] text-zinc-400 font-bold uppercase">Last Transaction</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex items-center gap-2 justify-end">
                       <button className="px-4 py-2 bg-white hover:bg-zinc-100 text-zinc-600 rounded-xl text-[10px] font-bold uppercase tracking-widest border border-zinc-200 transition-all opacity-0 group-hover:opacity-100 shadow-sm font-primary">
                          View Orders
                       </button>
                       <button className="p-2.5 rounded-xl hover:bg-zinc-100 text-zinc-400 transition-all">
                         <ShoppingCart className="w-5 h-5" />
                       </button>
                       <button 
                         onClick={() => handleToggleStatus(customer)}
                         className={`p-2.5 rounded-xl transition-all opacity-0 group-hover:opacity-100 ${
                           customer.is_active 
                             ? "hover:bg-amber-50 text-amber-500" 
                             : "hover:bg-green-50 text-green-500"
                         }`}
                         title={customer.is_active ? "Block Customer" : "Unblock Customer"}
                       >
                         {customer.is_active ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-20 text-center">
                    <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-100">
                      <Search className="w-8 h-8 text-zinc-200" />
                    </div>
                    <p className="text-zinc-900 font-bold text-lg">No customers found.</p>
                    <p className="text-sm text-zinc-400 mt-1 italic leading-relaxed">Try adjusting your search query or clear the filters.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
