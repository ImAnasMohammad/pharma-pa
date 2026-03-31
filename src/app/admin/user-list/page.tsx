"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { 
  Users, 
  UserPlus, 
  Shield, 
  Search, 
  Filter,
  BadgeCheck,
  Mail,
  UserCircle,
  Loader2,
  Trash2,
  Lock,
  Unlock,
  ShieldAlert,
  ShoppingBag,
  Zap,
  Phone
} from "lucide-react";
import UserModal from "@/components/admin/users/UserModal";

interface CustomerUser {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role_name: string;
  image?: string;
  google_id?: string;
  is_active: boolean;
  created_at: string;
}

export default function CustomerManagement() {
  const { data: session } = useSession();
  const [customers, setCustomers] = useState<CustomerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<CustomerUser | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const canManage = (session?.user as any)?.role === 'Admin';

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/customers");
      if (res.ok) {
        const data = await res.json();
        // The API returns some extra fields (walkin_count, etc.) 
        // we just need the base user fields for this management view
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

  const handleDelete = async (userId: number) => {
    if (!confirm("Are you sure you want to delete this customer account? This action cannot be undone.")) return;
    
    setActionLoading(userId);
    try {
      const res = await fetch(`/api/users/${userId}`, { method: "DELETE" });
      if (res.ok) {
        setCustomers(prev => prev.filter(u => u.id !== userId));
      } else {
        const result = await res.json();
        alert(result.error || "Failed to delete user");
      }
    } catch (error) {
      console.error("Delete user failed:", error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleStatus = async (user: CustomerUser) => {
    setActionLoading(user.id);
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !user.is_active })
      });
      
      if (res.ok) {
        setCustomers(prev => prev.map(u => 
          u.id === user.id ? { ...u, is_active: !user.is_active } : u
        ));
      } else {
        const result = await res.json();
        alert(result.error || "Failed to update status");
      }
    } catch (error) {
      console.error("Toggle status failed:", error);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredCustomers = customers.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         member.phone?.includes(searchQuery);
    return matchesSearch;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight font-primary">User Accounts</h1>
          <p className="text-zinc-500 text-sm mt-1">Manage ecommerce user profiles, control application access, and monitor account security.</p>
        </div>
        
        <div className="flex gap-3">
          {canManage && (
            <button 
              onClick={() => {
                setSelectedMember(null);
                setIsUserModalOpen(true);
              }}
              className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-2xl text-sm font-bold hover:opacity-90 transition-all shadow-lg active:scale-95 font-primary"
            >
              <UserPlus className="w-4 h-4" />
              Add New User
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Total Users</p>
          <h3 className="text-2xl font-bold text-zinc-900">{customers.length}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Active Accounts</p>
          <h3 className="text-2xl font-bold text-zinc-900">{customers.filter(u => u.is_active).length}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Blocked Users</p>
          <h3 className="text-2xl font-bold text-red-500">{customers.filter(u => !u.is_active).length}</h3>
        </div>
        <div className="bg-primary p-6 rounded-3xl shadow-lg border border-primary relative overflow-hidden">
          <Zap className="absolute right-[-10px] top-[-10px] w-24 h-24 text-white/10 rotate-12" />
          <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest mb-1">Account Health</p>
          <h3 className="text-2xl font-bold text-white">Security High</h3>
        </div>
      </div>

      <div className="glass rounded-[2.5rem] border border-zinc-100 overflow-hidden bg-white/50 backdrop-blur-xl shadow-sm">
        <div className="p-8 border-b border-zinc-100 flex flex-wrap gap-4 items-center justify-between">
           <div className="relative flex-1 max-w-md">
             <Search className="absolute left-4 top-3 w-4 h-4 text-zinc-400" />
             <input 
               type="text" 
               placeholder="Search users by name, email or phone..." 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-2.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
             />
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/50">
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">User Identity</th>
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Auth Method</th>
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Status & Security</th>
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-20 text-center">
                    <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary/20 mb-4" />
                    <p className="text-zinc-400 font-primary italic">Retrieving user database...</p>
                  </td>
                </tr>
              ) : filteredCustomers.map((member) => (
                <tr key={member.id} className="hover:bg-zinc-50/50 transition-colors group">
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white border border-zinc-100 rounded-2xl flex items-center justify-center text-zinc-400 shadow-sm overflow-hidden group-hover:border-primary/20 transition-all">
                        {member.image ? (
                          <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="flex flex-col items-center">
                            <UserCircle className="w-7 h-7" />
                            <span className="text-[8px] font-bold mt-0.5">{member.name.charAt(0)}</span>
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-zinc-900 mb-0.5 font-primary">{member.name}</p>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-[11px] text-zinc-500 font-bold">
                            <Mail className="w-3 h-3 text-primary/40" />
                            {member.email}
                          </div>
                          {member.phone && (
                            <div className="flex items-center gap-2 text-[11px] text-zinc-500 font-bold">
                              <Phone className="w-3 h-3 text-primary/40" />
                              {member.phone}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex flex-col gap-1.5">
                       <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest flex items-center gap-1.5 bg-zinc-100 px-3 py-1 rounded-full border border-zinc-200 max-w-fit">
                          <BadgeCheck className={`w-3 h-3 ${member.google_id ? 'text-primary' : 'text-green-500'}`} />
                          {member.google_id ? 'Google SSO' : 'Manual Registry'}
                       </span>
                       <span className="text-[9px] text-zinc-400 font-bold px-3 italic">
                          ID: {member.google_id || 'LOCAL-DB'}
                       </span>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex flex-col gap-1.5">
                       <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border max-w-fit ${
                         member.is_active ? 'bg-green-50 text-green-600 border-green-100' : 'bg-red-50 text-red-600 border-red-100'
                       }`}>
                         {member.is_active ? 'Account Active' : 'Account Blocked'}
                       </span>
                       {!member.is_active && (
                         <span className="text-[10px] text-red-400 font-bold flex items-center gap-1">
                           <ShieldAlert className="w-3 h-3" />
                           Sign-in disabled
                         </span>
                       )}
                    </div>
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex items-center gap-2 justify-end">
                       <button 
                         onClick={() => {
                           setSelectedMember(member);
                           setIsUserModalOpen(true);
                         }}
                         className="px-4 py-2 bg-white hover:bg-zinc-100 text-zinc-600 rounded-xl text-[10px] font-bold uppercase tracking-widest border border-zinc-200 transition-all opacity-0 group-hover:opacity-100 shadow-sm font-primary"
                       >
                          Manage
                       </button>
                       {canManage && (
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => handleToggleStatus(member)}
                              disabled={actionLoading === member.id}
                              className={`p-2.5 rounded-xl transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50 ${
                                member.is_active 
                                  ? "hover:bg-amber-50 text-amber-500" 
                                  : "hover:bg-green-50 text-green-500"
                              }`}
                              title={member.is_active ? "Block User" : "Unblock User"}
                            >
                              {actionLoading === member.id ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                              ) : member.is_active ? (
                                <Lock className="w-5 h-5" />
                              ) : (
                                <Unlock className="w-5 h-5" />
                              )}
                            </button>
                            <button 
                              onClick={() => handleDelete(member.id)}
                              disabled={actionLoading === member.id}
                              className="p-2.5 rounded-xl hover:bg-red-50 text-zinc-400 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50"
                              title="Delete Customer Account"
                            >
                              {actionLoading === member.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />}
                            </button>
                          </div>
                       )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <UserModal 
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onSuccess={fetchData}
        branches={[]} // Branches not needed for customers
        user={selectedMember ? ({ ...selectedMember, role_id: 0, branch_id: null } as any) : null}
      />
    </div>
  );
}
