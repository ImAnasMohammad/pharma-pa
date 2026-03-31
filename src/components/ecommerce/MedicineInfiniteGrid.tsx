"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { ShoppingCart, Search, Loader2 } from "lucide-react";
import AddToCartBtn from "./AddToCartBtn";
import WishlistToggle from "./WishlistToggle";

interface Medicine {
  id: number;
  name: string;
  generic_name: string;
  brand: string;
  dosage_form: string;
  price: number;
  image_url?: string;
  prescription_required: boolean;
}

export default function MedicineInfiniteGrid({ initialMedicines }: { initialMedicines: Medicine[] }) {
  const [medicines, setMedicines] = useState<Medicine[]>(initialMedicines);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialMedicines.length >= 12);
  const loaderRef = useRef<HTMLDivElement>(null);
  const searchParams = useSearchParams();

  // Reset when filters change
  useEffect(() => {
    setMedicines(initialMedicines);
    setPage(1);
    setHasMore(initialMedicines.length >= 12);
  }, [initialMedicines]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [hasMore, loading, page, searchParams]);

  const loadMore = async () => {
    setLoading(true);
    const nextPage = page + 1;
    const offset = nextPage * 12;
    
    const params = new URLSearchParams(searchParams.toString());
    params.set("limit", "12");
    params.set("offset", offset.toString());

    try {
      const res = await fetch(`/api/medicines?${params.toString()}`);
      const data = await res.json();
      
      if (data.length === 0) {
        setHasMore(false);
      } else {
        setMedicines((prev) => [...prev, ...data]);
        setPage(nextPage);
        if (data.length < 12) setHasMore(false);
      }
    } catch (error) {
      console.error("Error loading more medicines:", error);
    } finally {
      setLoading(false);
    }
  };

  if (medicines.length === 0) {
    return (
      <div className="py-32 text-center bg-white rounded-[3rem] border border-zinc-100 shadow-sm">
        <Search className="w-16 h-16 text-zinc-200 mx-auto mb-6" />
        <h3 className="text-xl font-serif text-zinc-900 mb-2">No results found</h3>
        <p className="text-zinc-500 max-w-xs mx-auto">We couldn't find any medicines matching your filters. Try adjusting them.</p>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
        {medicines.map((med, idx) => (
          <div key={`${med.id}-${idx}`} className="bg-white rounded-[1.5rem] p-4 border border-zinc-100 shadow-sm hover:shadow-xl hover:shadow-zinc-200/40 transition-all duration-500 group flex flex-col h-full">
            {/* Image Container */}
            <div className="aspect-[4/5] bg-zinc-50 rounded-[1.25rem] mb-6 relative overflow-hidden">
              <div className="absolute top-3 left-3 z-20">
                <span className="px-2 py-1 bg-white/90 backdrop-blur-md rounded-full text-[9px] font-black uppercase tracking-widest text-zinc-500 border border-zinc-100 shadow-sm">
                  {med.dosage_form}
                </span>
              </div>
              
              <WishlistToggle medicine={med} />

              <div className="w-full h-full flex items-center justify-center p-4 group-hover:scale-105 transition-transform duration-700 ease-out">
                {med.image_url ? (
                  <Image 
                    src={med.image_url} 
                    alt={med.name}
                    width={240}
                    height={240}
                    className="object-contain"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center">
                     <ShoppingCart className="w-6 h-6 text-zinc-300" />
                  </div>
                )}
              </div>
            </div>

            {/* Details */}
            <div className="flex-1 flex flex-col px-1">
              <div className="space-y-1.5 mb-6">
                 <p className="text-[9px] font-black text-medical-blue uppercase tracking-widest">{med.brand}</p>
                 <h3 className="font-bold text-lg text-zinc-900 leading-tight group-hover:text-medical-blue transition-colors line-clamp-1">{med.name}</h3>
                 <p className="text-xs text-zinc-400 font-medium line-clamp-1 leading-relaxed">{med.generic_name}</p>
              </div>

              <div className="mt-auto space-y-4">
                 <div className="flex items-end justify-between">
                    <div className="flex flex-col">
                       <span className="text-xl font-bold text-zinc-900">₹{med.price}</span>
                       {med.prescription_required && (
                         <span className="text-[8px] font-black text-red-500 uppercase tracking-widest mt-0.5">Prescription Req.</span>
                       )}
                    </div>
                 </div>
                 
                 <AddToCartBtn medicine={med} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Loading Indicator / Intersecting Div */}
      <div ref={loaderRef} className="py-12 flex justify-center">
        {loading && (
          <div className="flex items-center gap-3 text-zinc-400 font-bold text-sm uppercase tracking-widest animate-pulse">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading more products...
          </div>
        )}
        {!hasMore && medicines.length > 0 && (
          <p className="text-zinc-300 font-bold text-xs uppercase tracking-[0.3em]">You've reached the end of the collection</p>
        )}
      </div>
    </div>
  );
}
