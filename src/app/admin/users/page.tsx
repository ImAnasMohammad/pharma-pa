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
  Building2,
  Loader2,
  Key,
  Trash2,
  Lock,
  Unlock
} from "lucide-react";
import UserModal from "@/components/admin/users/UserModal";
import ChangePasswordModal from "@/components/admin/users/ChangePasswordModal";

interface TeamMember {
  id: number;
  name: string;
  email: string;
  role_name: string;
  branch_name?: string;
  image?: string;
  google_id?: string;
  is_active: boolean;
}

export default function ManageEmployees() {
  const { data: session } = useSession();
  const [staff, setStaff] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState("All");
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const [branches, setBranches] = useState([]);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const canManage = (session?.user as any)?.role === 'Admin';

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [userRes, branchRes] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/branches")
      ]);
      
      if (userRes.ok) {
        const userData = await userRes.json();
        setStaff(userData);
      }
      
      if (branchRes.ok) {
        setBranches(await branchRes.json());
      }
    } catch (error) {
      console.error("Failed to fetch staff data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (userId: number) => {
    if (!confirm("Are you sure you want to delete this staff member? This action cannot be undone.")) return;
    
    setActionLoading(userId);
    try {
      const res = await fetch(`/api/users/${userId}`, { method: "DELETE" });
      if (res.ok) {
        setStaff(prev => prev.filter(u => u.id !== userId));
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

  const handleToggleStatus = async (user: TeamMember) => {
    setActionLoading(user.id);
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !user.is_active })
      });
      
      if (res.ok) {
        setStaff(prev => prev.map(u => 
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

  const filteredStaff = staff.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         member.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = selectedRole === "All" || member.role_name === selectedRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight font-primary">Staff Management</h1>
          <p className="text-zinc-500 text-sm mt-1">Manage internal accounts, assign roles, and allocate staff to pharmacy branches.</p>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={() => setIsPasswordOpen(true)}
            className="flex items-center gap-2 bg-white border border-zinc-200 text-zinc-600 px-5 py-2.5 rounded-2xl text-sm font-bold hover:bg-zinc-50 transition-all shadow-sm active:scale-95 font-primary"
          >
            <Key className="w-4 h-4" />
            My Security
          </button>
          
          {canManage && (
            <button 
              onClick={() => {
                setSelectedMember(null);
                setIsUserModalOpen(true);
              }}
              className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-2xl text-sm font-bold hover:opacity-90 transition-all shadow-lg active:scale-95 font-primary"
            >
              <UserPlus className="w-4 h-4" />
              Invite Staff
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Total Staff</p>
          <h3 className="text-2xl font-bold text-zinc-900">{staff.length}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Administrators</p>
          <h3 className="text-2xl font-bold text-zinc-900">{staff.filter(u => u.role_name === 'Admin').length}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Branch Managers</p>
          <h3 className="text-2xl font-bold text-zinc-900">{staff.filter(u => u.role_name === 'Manager').length}</h3>
        </div>
        <div className="bg-primary p-6 rounded-3xl shadow-lg border border-primary">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">System Health</p>
          <h3 className="text-2xl font-bold text-white">All Active</h3>
        </div>
      </div>

      <div className="glass rounded-[2.5rem] border border-zinc-100 overflow-hidden bg-white/50 backdrop-blur-xl shadow-sm">
        <div className="p-8 border-b border-zinc-100 flex flex-wrap gap-4 items-center justify-between">
           <div className="relative flex-1 max-w-md">
             <Search className="absolute left-4 top-3 w-4 h-4 text-zinc-400" />
             <input 
               type="text" 
               placeholder="Search staff by name, email or role..." 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-2.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
             />
           </div>
           <div className="flex items-center gap-2 relative">
             <Filter className="w-4 h-4 text-zinc-400 absolute left-4 pointer-events-none" />
             <select 
               value={selectedRole}
               onChange={(e) => setSelectedRole(e.target.value)}
               className="bg-white border border-zinc-200 rounded-2xl py-2.5 pl-11 pr-10 text-sm font-bold text-zinc-600 outline-none focus:ring-4 focus:ring-primary/10 transition-all appearance-none cursor-pointer shadow-sm active:scale-95 font-primary"
               style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'currentColor\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.75rem center', backgroundSize: '1rem' }}
             >
                <option value="All">All Roles</option>
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Employee">Employee</option>
             </select>
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/50">
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Team Member</th>
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Role & Security</th>
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Branch Assignment</th>
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-20 text-center">
                    <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary/20 mb-4" />
                    <p className="text-zinc-400 font-primary italic">Syncing personnel records...</p>
                  </td>
                </tr>
              ) : filteredStaff.map((member) => (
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
                        <div className="flex items-center gap-2 text-xs text-zinc-500 font-bold">
                          <Mail className="w-3 h-3 text-primary/40" />
                          {member.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex flex-col gap-1.5">
                       <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border max-w-fit ${
                         member.role_name === 'Admin' ? 'bg-medical-blue/10 text-primary border-primary/10' :
                         member.role_name === 'Manager' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                         'bg-zinc-100 text-zinc-600 border-zinc-200'
                       }`}>
                         <Shield className="w-3 h-3" />
                         {member.role_name}
                       </span>
                       <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-tighter flex items-center gap-1">
                          <BadgeCheck className={`w-3 h-3 ${member.google_id ? 'text-primary' : 'text-green-500'}`} />
                          Auth: {member.google_id ? 'Google SSO' : 'Internal Secure'}
                       </span>
                       {!member.is_active && (
                         <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 text-red-600 text-[9px] font-bold uppercase border border-red-100 max-w-fit mt-1">
                           <Lock className="w-3 h-3" />
                           Account Blocked
                         </span>
                       )}
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-zinc-50 rounded-lg flex items-center justify-center text-zinc-400 group-hover:bg-primary/5 transition-all">
                         <Building2 className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-bold text-zinc-900">{member.branch_name || 'Global Access'}</span>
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
                       {canManage && (session?.user as any)?.id !== member.id.toString() && (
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
                              title="Delete Staff Member"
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
        branches={branches}
        user={selectedMember}
      />

      <ChangePasswordModal 
        isOpen={isPasswordOpen}
        onClose={() => setIsPasswordOpen(false)}
        onSuccess={() => alert("Password updated successfully!")}
      />
    </div>
  );
}
