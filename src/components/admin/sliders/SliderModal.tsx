"use client";

import { useState, useEffect } from "react";
import { X, Image as ImageIcon, Link as LinkIcon, Hash, Eye, EyeOff, Loader2, Save, Trash2 } from "lucide-react";

interface Slider {
  id?: number;
  title: string;
  subtitle: string;
  image_url: string;
  redirect_url: string;
  display_order: number;
  is_active: boolean;
}

interface SliderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  slider?: Slider | null;
}

export default function SliderModal({ isOpen, onClose, onSuccess, slider }: SliderModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [formData, setFormData] = useState<Slider>({
    title: "",
    subtitle: "",
    image_url: "",
    redirect_url: "",
    display_order: 0,
    is_active: true
  });

  const isEdit = !!slider;

  useEffect(() => {
    if (slider) {
      setFormData(slider);
      setImagePreview(slider.image_url);
    } else {
      setFormData({
        title: "",
        subtitle: "",
        image_url: "",
        redirect_url: "",
        display_order: 0,
        is_active: true
      });
      setImagePreview(null);
    }
    setImageFile(null);
  }, [slider, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const url = isEdit ? `/api/sliders/${slider?.id}` : "/api/sliders";
    const method = isEdit ? "PATCH" : "POST";

    const payload = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      payload.append(key, value.toString());
    });
    if (imageFile) {
      payload.append("image", imageFile);
    }

    try {
      const res = await fetch(url, {
        method,
        body: payload
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || `Failed to ${isEdit ? 'update' : 'create'} slider`);

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!slider?.id || !confirm("Are you sure you want to delete this slider?")) return;
    
    setLoading(true);
    try {
      const res = await fetch(`/api/sliders/${slider.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete slider");
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'number') {
      const numValue = parseInt(value);
      setFormData(prev => ({ ...prev, [name]: isNaN(numValue) ? 0 : numValue }));
    } else if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-all animate-in fade-in duration-200">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl border border-zinc-100 flex flex-col scale-in-center animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-8 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900 tracking-tight font-primary">
              {isEdit ? "Edit Hero Slide" : "Create New Slide"}
            </h2>
            <p className="text-zinc-500 text-sm mt-1">
              Configure the visuals and messaging for your homepage hero section.
            </p>
          </div>
          <div className="flex gap-2">
            {isEdit && (
              <button 
                onClick={handleDelete}
                className="p-2 hover:bg-red-50 text-red-400 hover:text-red-500 rounded-xl transition-colors"
              >
                <Trash2 className="w-6 h-6" />
              </button>
            )}
            <button onClick={onClose} className="p-2 hover:bg-zinc-200 rounded-xl transition-colors text-zinc-400">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto max-h-[70vh]">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl flex items-center gap-3 text-sm font-medium">
              <ImageIcon className="w-5 h-5 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-6">
            <div className="col-span-2 space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Main Heading</label>
              <input 
                required name="title" value={formData.title} onChange={handleChange}
                placeholder="Seasonal Offer: 20% Off"
                className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3.5 px-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold"
              />
            </div>

            <div className="col-span-2 space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Sub-heading / Description</label>
              <textarea 
                required name="subtitle" value={formData.subtitle} onChange={handleChange}
                placeholder="Get the best deals on healthcare products this winter."
                rows={2}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3.5 px-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium resize-none"
              />
            </div>

            <div className="col-span-2 space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Hero Image</label>
              
              <div className="flex flex-col gap-4">
                {imagePreview ? (
                  <div className="relative h-48 rounded-2xl overflow-hidden border border-zinc-200 group">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview(null);
                        setFormData(prev => ({ ...prev, image_url: "" }));
                      }}
                      className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-all active:scale-95"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center pointer-events-none">
                       <p className="text-white text-[10px] font-bold uppercase tracking-widest bg-black/40 px-3 py-1 rounded-full backdrop-blur-sm">Change Image</p>
                    </div>
                  </div>
                ) : (
                  <div className="h-48 rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50 flex flex-col items-center justify-center text-zinc-400 gap-2 hover:bg-zinc-100 transition-all cursor-pointer relative overflow-hidden group">
                    <ImageIcon className="w-8 h-8 group-hover:scale-110 transition-transform" />
                    <p className="text-xs font-bold tracking-tight">Click to select 1920x800 image</p>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setImageFile(file);
                          setImagePreview(URL.createObjectURL(file));
                        }
                      }}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                )}
                
                <div className="relative">
                  <ImageIcon className="absolute left-4 top-3.5 w-4 h-4 text-zinc-400" />
                  <input 
                    name="image_url" value={formData.image_url} onChange={handleChange}
                    placeholder="...or paste an external image URL"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5 flex-1">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Action Link (Redirect)</label>
              <div className="relative">
                <LinkIcon className="absolute left-4 top-3.5 w-4 h-4 text-zinc-400" />
                <input 
                  required name="redirect_url" value={formData.redirect_url} onChange={handleChange}
                  placeholder="/category/medicines"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5 flex-1">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Priority / Rank</label>
              <div className="relative">
                <Hash className="absolute left-4 top-3.5 w-4 h-4 text-zinc-400" />
                <input 
                  type="number" name="display_order" value={formData.display_order} onChange={handleChange}
                  placeholder="0"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold"
                />
              </div>
            </div>

            <div className="col-span-2 flex items-center justify-between p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
               <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${formData.is_active ? 'bg-primary/10 text-primary' : 'bg-zinc-200 text-zinc-400'}`}>
                    {formData.is_active ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-zinc-900">Visibility Status</p>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                       {formData.is_active ? "Visible on storefront" : "Hidden from customers"}
                    </p>
                  </div>
               </div>
               <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={formData.is_active} 
                    onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
               </label>
            </div>
          </div>
        </form>

        <div className="p-8 border-t border-zinc-100 flex gap-4 bg-zinc-50/50 justify-end">
          <button onClick={onClose} className="px-8 py-3 rounded-2xl text-sm font-bold text-zinc-500 hover:bg-zinc-200 transition-all font-primary">
            Cancel
          </button>
          <button 
            onClick={handleSubmit} disabled={loading}
            className={`px-10 py-3 bg-primary text-white rounded-2xl text-sm font-bold shadow-xl hover:opacity-95 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50 font-primary`}
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {isEdit ? "Save Changes" : "Deploy Slide"}
          </button>
        </div>
      </div>
    </div>
  );
}
