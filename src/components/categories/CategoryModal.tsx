"use client";

import { useState, useEffect } from "react";
import { X, Save, AlertCircle, Loader2 } from "lucide-react";
import SearchableSelect from "@/components/ui/SearchableSelect";

interface Category {
  id: number;
  name: string;
  parent_id?: number | null;
  description?: string;
  image_url?: string;
}

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  parents: Category[];
  initialData?: Category | null;
}

export default function CategoryModal({ isOpen, onClose, onSuccess, parents, initialData }: CategoryModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    parent_id: "",
    description: ""
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        parent_id: initialData.parent_id ? String(initialData.parent_id) : "",
        description: initialData.description || ""
      });
      setImagePreview(initialData.image_url || null);
    } else {
      setFormData({ name: "", parent_id: "", description: "" });
      setImagePreview(null);
    }
    setImageFile(null);
    setError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("parent_id", formData.parent_id);
      formDataToSend.append("description", formData.description);
      if (imageFile) {
        formDataToSend.append("image", imageFile);
      } else if (initialData?.image_url) {
        formDataToSend.append("image_url", initialData.image_url);
      }

      const url = initialData ? `/api/categories/${initialData.id}` : "/api/categories";
      const method = initialData ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        body: formDataToSend
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || `Failed to ${initialData ? 'update' : 'create'} category`);

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setError("Please select an image file.");
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl border border-zinc-100 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
          <div>
            <h2 className="text-xl font-bold text-zinc-900 tracking-tight font-primary">
              {initialData ? "Edit Category" : "Add Category"}
            </h2>
            <p className="text-zinc-500 text-xs mt-0.5">
              {initialData ? "Modify existing classification." : "Create a new medicine classification group."}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-zinc-200 rounded-xl transition-colors text-zinc-400 hover:text-zinc-900"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-2xl flex items-center gap-3 text-xs font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Image Upload Area */}
          <div className="flex items-center gap-4 p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
            <div className="w-16 h-16 bg-white rounded-xl border-2 border-dashed border-zinc-200 flex items-center justify-center overflow-hidden flex-shrink-0 relative group">
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <X className="w-5 h-5 text-zinc-300" />
              )}
              <label className="absolute inset-0 bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-[9px] font-bold uppercase tracking-widest text-center">
                Change
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            </div>
            <div className="flex-1 space-y-0.5">
              <h4 className="text-xs font-bold text-zinc-900 tracking-tight">Category Icon</h4>
              <p className="text-[10px] text-zinc-500 leading-tight">Represent this group with an icon.</p>
              <div className="pt-1">
                 <label className="inline-flex items-center px-2 py-1 bg-white border border-zinc-200 rounded-lg text-[9px] font-bold text-zinc-900 uppercase tracking-widest cursor-pointer hover:bg-zinc-50 transition-all shadow-sm">
                   Select
                   <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                 </label>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Category Name *</label>
              <input 
                required name="name" value={formData.name} onChange={handleChange}
                placeholder="e.g. Antibiotics"
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl py-2 px-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all"
              />
            </div>

            <SearchableSelect 
              label="Parent Category (Optional)"
              options={parents}
              value={formData.parent_id}
              onChange={(val) => setFormData(prev => ({ ...prev, parent_id: String(val) }))}
              placeholder="Select parent category"
            />

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Description</label>
              <textarea 
                name="description" value={formData.description} onChange={handleChange}
                placeholder="Describe this category..."
                rows={2}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl py-2 px-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all resize-none"
              />
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-6 border-t border-zinc-100 flex gap-3 bg-zinc-50/50 justify-end">
          <button 
            type="button" onClick={onClose}
            className="px-6 py-2.5 rounded-xl text-sm font-bold text-zinc-500 hover:bg-zinc-200 transition-all"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit} disabled={loading}
            className="px-8 py-2.5 bg-primary text-white rounded-xl text-sm font-bold shadow-xl shadow-primary/20 hover:opacity-95 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Category
          </button>
        </div>
      </div>
    </div>
  );
}
