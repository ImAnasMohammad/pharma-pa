"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { 
  Image as ImageIcon, 
  Plus, 
  MoreHorizontal,
  Eye,
  EyeOff,
  Link as LinkIcon,
  MoveVertical,
  ChevronRight,
  Loader2
} from "lucide-react";
import SliderModal from "@/components/admin/sliders/SliderModal";

interface Slider {
  id: number;
  title: string;
  subtitle: string;
  image_url: string;
  redirect_url: string;
  display_order: number;
  is_active: boolean;
}

export default function ManageSliders() {
  const { data: session } = useSession();
  const [sliders, setSliders] = useState<Slider[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSlider, setSelectedSlider] = useState<Slider | null>(null);

  const canManage = (session?.user as any)?.role === 'Admin';

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/sliders");
      if (res.ok) {
        const data = await res.json();
        setSliders(data);
      }
    } catch (error) {
      console.error("Failed to fetch sliders:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleEdit = (slider: Slider) => {
    setSelectedSlider(slider);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setSelectedSlider(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight font-primary">Homepage Sliders</h1>
          <p className="text-zinc-500 text-sm mt-1">Design and arrange the promotional banners on your customer-facing storefront.</p>
        </div>
        
        {canManage && (
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-2xl text-sm font-bold hover:opacity-90 transition-all shadow-lg active:scale-95 font-primary"
          >
            <Plus className="w-4 h-4" />
            Create Slide
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2.5rem] border border-zinc-100 shadow-sm">
           <Loader2 className="w-10 h-10 animate-spin text-primary/20 mb-4" />
           <p className="text-zinc-400 font-primary italic underline-offset-4">Synchronizing creative assets...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sliders.map((slider) => (
            <div key={slider.id} className="group bg-white rounded-[2.5rem] border border-zinc-100 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-zinc-200 transition-all hover:-translate-y-2">
              <div className="relative h-48 overflow-hidden bg-zinc-100">
                <img 
                  src={slider.image_url} 
                  alt={slider.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/60 to-transparent opacity-60" />
                <div className="absolute top-4 right-4 flex gap-2">
                    <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest backdrop-blur-md flex items-center gap-1.5 shadow-xl ${
                      slider.is_active ? 'bg-white/90 text-zinc-900' : 'bg-red-500/90 text-white'
                    }`}>
                      {slider.is_active ? (
                        <>
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                          Live
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3" />
                          Hidden
                        </>
                      )}
                    </div>
                </div>
              </div>

              <div className="p-7">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-zinc-900 tracking-tight font-primary line-clamp-1 group-hover:text-primary transition-colors">{slider.title}</h3>
                  <button onClick={() => handleEdit(slider)} className="text-zinc-400 hover:text-zinc-900 transition-colors">
                      <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-xs text-zinc-500 mb-6 line-clamp-2 font-medium leading-relaxed">{slider.subtitle}</p>
                
                <div className="flex items-center gap-4 py-4 border-t border-zinc-50 bg-zinc-50/30 rounded-2xl px-4">
                  <div className="flex-1">
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none mb-1.5">Priority</p>
                      <div className="flex items-center gap-1.5 font-bold text-zinc-900 text-sm">
                        <MoveVertical className="w-3 h-3 text-zinc-400" />
                        Rank {slider.display_order}
                      </div>
                  </div>
                  <div className="flex-1">
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none mb-1.5">Destination</p>
                      <a href={slider.redirect_url} target="_blank" className="flex items-center gap-1.5 font-bold text-medical-blue hover:underline text-sm truncate">
                        <LinkIcon className="w-3 h-3" />
                        Visit Link
                      </a>
                  </div>
                </div>
              </div>
              
              <div className="px-7 pb-7">
                <button 
                  onClick={() => handleEdit(slider)}
                  className="w-full py-3.5 bg-zinc-900 text-white rounded-2xl text-[10px] font-bold uppercase tracking-widest shadow-lg hover:shadow-zinc-300 hover:scale-[1.02] active:scale-95 transition-all font-primary"
                >
                  Edit Configuration
                </button>
              </div>
            </div>
          ))}
          
          {canManage && (
            <div 
              onClick={handleCreate}
              className="border-2 border-dashed border-zinc-200 rounded-[2.5rem] h-full flex flex-col items-center justify-center p-12 text-center text-zinc-400 hover:border-primary/40 hover:bg-primary/5 hover:text-primary/60 transition-all cursor-pointer group/add min-h-[400px]"
            >
              <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center group-hover/add:bg-primary group-hover/add:text-white transition-all mb-4 shadow-sm">
                  <ImageIcon className="w-8 h-8" />
              </div>
              <p className="font-bold tracking-tight text-zinc-600 font-primary">Add New Key Vision</p>
              <p className="text-[10px] mt-1 font-bold uppercase tracking-widest opacity-60">Dimensions: 1920x800 recommended</p>
              <Plus className="w-6 h-6 mt-6 text-zinc-200 group-hover/add:text-primary transition-colors animate-bounce" />
            </div>
          )}
        </div>
      )}

      <SliderModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchData}
        slider={selectedSlider}
      />
    </div>
  );
}
