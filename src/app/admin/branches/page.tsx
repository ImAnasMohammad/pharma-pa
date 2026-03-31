"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { 
  Building2, 
  MapPin, 
  Phone, 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal,
  Navigation,
  Globe,
  Trash2,
  Edit2,
  Loader2
} from "lucide-react";
import BranchModal from "@/components/admin/branches/BranchModal";

interface Branch {
  id: number;
  name: string;
  address: string;
  phone: string;
  city: string;
  state: string;
}

export default function ManageBranches() {
  const { data: session } = useSession();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const router = useRouter();

  // Permission Check
  const canManage = (session?.user as any)?.role === 'Admin';

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/branches");
      const data = await res.json();
      if (Array.isArray(data)) {
        setBranches(data);
      }
    } catch (error) {
      console.error("Failed to fetch branches:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setSelectedBranch(null);
    setIsModalOpen(true);
  };

  const handleEdit = (branch: Branch) => {
    setSelectedBranch(branch);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this branch?")) return;
    
    setActionLoading(id);
    try {
      const res = await fetch(`/api/branches/${id}`, { method: "DELETE" });
      if (res.ok) {
        setBranches(prev => prev.filter(b => b.id !== id));
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete branch");
      }
    } catch (error) {
      console.error("Delete failed:", error);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredBranches = branches.filter(branch => {
    const name = branch.name?.toLowerCase() || "";
    const city = branch.city?.toLowerCase() || "";
    const phone = branch.phone || "";
    const query = searchQuery.toLowerCase();
    
    return name.includes(query) || city.includes(query) || phone.includes(query);
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight font-primary">Pharmacy Network</h1>
          <p className="text-zinc-500 text-sm mt-1">Manage physical pharmacy locations and their contact details.</p>
        </div>
        
        {canManage && (
          <button 
            onClick={handleAdd}
            className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-2xl text-sm font-bold hover:opacity-90 transition-all shadow-lg active:scale-95 font-primary"
          >
            <Plus className="w-4 h-4" />
            Add New Branch
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Total Locations</p>
          <h3 className="text-2xl font-bold text-zinc-900">{branches.length}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Active Regions</p>
          <h3 className="text-2xl font-bold text-zinc-900">{new Set(branches.map(b => b.state)).size}</h3>
        </div>
        <div className="bg-primary p-6 rounded-3xl shadow-lg border border-primary">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Operating Status</p>
          <h3 className="text-2xl font-bold text-white">Full Capacity</h3>
        </div>
      </div>

      <div className="glass rounded-[2.5rem] border border-zinc-100 overflow-hidden bg-white/50 backdrop-blur-xl transition-all shadow-sm">
        <div className="p-8 border-b border-zinc-100 flex flex-wrap gap-4 items-center justify-between">
           <div className="relative flex-1 max-w-md">
             <Search className="absolute left-4 top-3 w-4 h-4 text-zinc-400" />
             <input 
               type="text" 
               placeholder="Search by branch name, city or phone..." 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-2.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
             />
           </div>
           <div className="flex gap-2">
             <button className="flex items-center gap-2 px-5 py-2.5 border border-zinc-200 rounded-2xl text-sm font-bold text-zinc-600 hover:bg-white transition-all font-primary">
                <Filter className="w-4 h-4" /> Filters
             </button>
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/50">
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Branch Identity</th>
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Location Details</th>
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100">Contact</th>
                <th className="p-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-100 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-zinc-400">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                    Loading branches...
                  </td>
                </tr>
              ) : filteredBranches.map((branch) => (
                <tr key={branch.id} className="hover:bg-zinc-50/50 transition-colors group">
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-zinc-900 leading-none mb-1">{branch.name}</p>
                        <div className="flex items-center gap-1.5">
                           <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                           <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Active</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex items-start gap-2 max-w-xs">
                      <MapPin className="w-4 h-4 text-zinc-400 mt-0.5" />
                      <div>
                        <p className="font-bold text-zinc-700">{branch.city}, {branch.state}</p>
                        <p className="text-xs text-zinc-500 leading-snug mt-0.5">{branch.address}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-2 text-zinc-600 font-medium">
                      <Phone className="w-3.5 h-3.5 text-zinc-400" />
                      {branch.phone}
                    </div>
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <button 
                        onClick={() => handleEdit(branch)}
                        className="p-2.5 rounded-xl hover:bg-zinc-100 text-zinc-400 hover:text-blue-600 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(branch.id)}
                        disabled={actionLoading === branch.id}
                        className="p-2.5 rounded-xl hover:bg-red-50 text-zinc-400 hover:text-red-600 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50"
                      >
                        {actionLoading === branch.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                      <button 
                        onClick={() => router.push(`/admin/inventory?branchId=${branch.id}`)}
                        className="px-4 py-2 bg-primary text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:opacity-90 transition-all shadow-lg active:scale-95 flex items-center gap-2 ml-2"
                      >
                        Manage <Navigation className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {!loading && branches.length === 0 && (
            <div className="p-20 text-center border-t border-zinc-100">
              <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Globe className="w-10 h-10 text-zinc-300" />
              </div>
              <p className="text-zinc-900 text-lg font-bold tracking-tight font-primary">No branches established.</p>
              <p className="text-sm text-zinc-500 mt-1 max-w-xs mx-auto italic leading-relaxed">Initialize your pharmacy network by adding a physical location to the platform.</p>
              <button 
                onClick={handleAdd}
                className="mt-8 px-8 py-3 bg-primary text-white rounded-2xl text-sm font-bold hover:opacity-90 transition-all shadow-xl active:scale-95 font-primary"
              >
                Add Your First Branch
              </button>
            </div>
          )}

          {!loading && branches.length > 0 && filteredBranches.length === 0 && (
            <div className="p-20 text-center border-t border-zinc-100">
               <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-zinc-200" />
               </div>
               <p className="text-zinc-900 font-bold text-lg">No matches found for "{searchQuery}"</p>
               <p className="text-sm text-zinc-400 mt-1 italic tracking-tight">Try adjusting your search criteria or clearing certain keywords.</p>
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

      <BranchModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchBranches}
        initialData={selectedBranch}
      />
    </div>
  );
}
