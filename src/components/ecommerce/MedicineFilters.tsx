"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";

interface Category {
  id: number;
  name: string;
}

export default function MedicineFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategories = searchParams.get("category")?.split(",").filter(Boolean) || [];
  const currentSort = searchParams.get("sort") || "";
  const currentPrescription = searchParams.get("prescription") || "";

  const updateSearch = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1");
    router.push(`/medicines?${params.toString()}`);
  };

  const handleCategoryToggle = (id: string) => {
    const params = new URLSearchParams(searchParams.toString());
    let categories = params.get("category")?.split(",").filter(Boolean) || [];
    
    if (categories.includes(id)) {
      categories = categories.filter(c => c !== id);
    } else {
      categories.push(id);
    }

    if (categories.length > 0) {
      params.set("category", categories.join(","));
    } else {
      params.delete("category");
    }
    
    params.set("page", "1");
    router.push(`/medicines?${params.toString()}`);
  };

  return (
    <div className="space-y-8 sticky top-24">
      {/* Sorting Dropdown */}
      <div>
        <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest mb-4">Sort By</h3>
        <div className="relative group">
          <select 
            value={currentSort}
            onChange={(e) => updateSearch("sort", e.target.value)}
            className="w-full bg-white border border-zinc-100 rounded-2xl px-5 py-4 text-sm font-bold text-zinc-900 outline-none appearance-none cursor-pointer focus:border-medical-blue transition-all"
          >
            <option value="">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
            <option value="name_desc">Name: Z to A</option>
          </select>
          <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none group-hover:text-zinc-900 transition-colors" />
        </div>
      </div>

      {/* Category Filter - Checkboxes */}
      <div>
        <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest mb-4">Categories</h3>
        <div className="space-y-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
          {categories.map((cat) => (
            <label key={cat.id} className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="checkbox" 
                checked={currentCategories.includes(cat.id.toString())}
                onChange={() => handleCategoryToggle(cat.id.toString())}
                className="w-5 h-5 rounded-lg border-zinc-200 text-medical-blue focus:ring-medical-blue transition-all"
              />
              <span className={`text-sm font-bold transition-colors ${
                currentCategories.includes(cat.id.toString()) ? "text-zinc-900" : "text-zinc-500 group-hover:text-zinc-700"
              }`}>
                {cat.name}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Prescription Toggle */}
      <div>
        <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest mb-4">Availability</h3>
        <div className="space-y-3">
          {[
            { label: "Prescription Required", value: "true" },
            { label: "Over the Counter", value: "false" }
          ].map((opt) => (
            <label key={opt.value} className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="checkbox" 
                checked={currentPrescription === opt.value}
                onChange={() => updateSearch("prescription", currentPrescription === opt.value ? "" : opt.value)}
                className="w-5 h-5 rounded-lg border-zinc-200 text-medical-blue focus:ring-medical-blue transition-all"
              />
              <span className={`text-sm font-bold transition-colors ${
                currentPrescription === opt.value ? "text-zinc-900" : "text-zinc-500 group-hover:text-zinc-700"
              }`}>
                {opt.label}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
