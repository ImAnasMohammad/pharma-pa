"use client";

import { useState, useEffect } from "react";
import { 
  Tag, 
  FolderTree, 
  Plus, 
  Search, 
  MoreHorizontal,
  Layers,
  ChevronRight,
  Loader2,
  X
} from "lucide-react";
import CategoryModal from "@/components/categories/CategoryModal";

export default function ManageCategories() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [deleting, setDeleting] = useState<number | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/categories");
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const filteredCategories = categories.filter(cat => 
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (category: any) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this category? Subcategories will also be affected.")) return;
    
    try {
      setDeleting(id);
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to delete category");
      }
      fetchCategories();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setDeleting(null);
    }
  };

  const parents = filteredCategories.filter(c => !c.parent_id);
  const getChildren = (id: number) => filteredCategories.filter(c => c.parent_id === id);
  const rootParents = categories.filter(c => !c.parent_id).map(c => ({ id: c.id, name: c.name }));

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Medicine Categories</h1>
          <p className="text-zinc-500 text-sm mt-1">Organize your medicines into logical groups and hierarchies.</p>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-2xl text-sm font-bold hover:opacity-95 transition-all shadow-lg active:scale-95"
        >
          <Plus className="w-4 h-4" />
          New Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Total Categories</p>
          <h3 className="text-2xl font-bold text-zinc-900">{categories.length}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Top Level</p>
          <h3 className="text-2xl font-bold text-zinc-900">{categories.filter(c => !c.parent_id).length}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Subcategories</p>
          <h3 className="text-2xl font-bold text-zinc-900">{categories.filter(c => c.parent_id).length}</h3>
        </div>
        <div className="bg-primary p-6 rounded-3xl shadow-lg border border-primary">
          <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest mb-1">System Status</p>
          <h3 className="text-2xl font-bold text-white font-primary italic">Active</h3>
        </div>
      </div>

      <div className="glass rounded-[2.5rem] border border-zinc-100 overflow-hidden bg-white/50 backdrop-blur-xl">
        <div className="p-8 border-b border-zinc-100 flex flex-wrap gap-4 items-center justify-between">
           <div className="relative flex-1 max-w-md">
             <Search className="absolute left-4 top-3 w-4 h-4 text-zinc-400" />
             <input 
               type="text" 
               placeholder="Search categories..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-2.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all"
             />
           </div>
        </div>

        <div className="p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-20 gap-4">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Loading taxonomy...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {parents.map((parent) => {
                const children = getChildren(parent.id);
                return (
                  <div key={parent.id} className="group bg-white border border-zinc-100 rounded-3xl overflow-hidden hover:border-primary/30 transition-all">
                    <div className="p-6 flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className="w-12 h-12 bg-zinc-50 rounded-2xl flex items-center justify-center text-zinc-400 group-hover:bg-primary/10 group-hover:text-primary transition-all overflow-hidden border border-zinc-100">
                          {parent.image_url ? (
                            <img 
                              src={parent.image_url} 
                              alt={parent.name} 
                              className="w-full h-full object-cover" 
                            />
                          ) : (
                            <FolderTree className="w-6 h-6" />
                          )}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">{parent.name}</h3>
                          <p className="text-xs text-zinc-500 font-medium">{parent.description || 'No description provided.'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                           <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Contains</span>
                           <span className="text-sm font-bold text-zinc-900">{children.length} Sub-categories</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => handleEdit(parent)}
                            className="p-2.5 rounded-xl hover:bg-primary/10 text-primary transition-all text-xs font-bold"
                          >
                            Edit
                          </button>
                          <button 
                            onClick={() => handleDelete(parent.id)}
                            disabled={deleting === parent.id}
                            className="p-2.5 rounded-xl hover:bg-red-50 text-red-500 transition-all text-xs font-bold"
                          >
                            {deleting === parent.id ? "..." : "Delete"}
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    {children.length > 0 && (
                      <div className="px-6 pb-6 pt-0 flex flex-wrap gap-2">
                         {children.map(child => (
                           <div 
                             key={child.id} 
                             onClick={() => handleEdit(child)}
                             className="px-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-xs font-bold text-zinc-600 flex items-center gap-2 hover:bg-white hover:border-primary/30 transition-all cursor-pointer group/child overflow-hidden relative"
                           >
                              {child.image_url ? (
                                <img 
                                  src={child.image_url} 
                                  alt={child.name} 
                                  className="w-4 h-4 rounded-md object-cover" 
                                />
                              ) : (
                                <Tag className="w-3 h-3 text-zinc-400 group-hover/child:text-primary" />
                              )}
                              {child.name}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(child.id);
                                }}
                                className="ml-1 p-1 rounded-md hover:bg-red-50 text-red-400 opacity-0 group-hover/child:opacity-100 transition-all"
                              >
                                <X className="w-3 h-3" />
                              </button>
                           </div>
                         ))}
                      </div>
                    )}
                  </div>
                );
              })}
              
              {parents.length === 0 && (
                <div className="p-20 text-center border-2 border-dashed border-zinc-100 rounded-[2.5rem]">
                   <FolderTree className="w-12 h-12 text-zinc-100 mx-auto mb-4" />
                   <p className="text-zinc-900 font-bold text-lg">No Categories Found</p>
                   <p className="text-sm text-zinc-400 mt-1 italic">Define your taxonomy to start organizing medicines.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <CategoryModal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setEditingCategory(null);
        }} 
        onSuccess={fetchCategories}
        parents={rootParents}
        initialData={editingCategory}
      />
    </div>
  );
}
