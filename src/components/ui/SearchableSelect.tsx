"use client";

import { useState, useRef, useEffect } from "react";
import { Search, ChevronDown, Check } from "lucide-react";

interface Option {
  id: string | number;
  name: string;
  image_url?: string;
}

interface SearchableSelectProps {
  options: Option[];
  value: string | number;
  onChange: (value: string | number) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
}

export default function SearchableSelect({ 
  options, 
  value, 
  onChange, 
  placeholder = "Select an option",
  label,
  required
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(opt => String(opt.id) === String(value));

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = options.filter(opt => 
    opt.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-1.5 relative" ref={containerRef}>
      {label && (
        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">
          {label} {required && "*"}
        </label>
      )}
      
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full bg-zinc-50 border ${isOpen ? 'border-primary ring-4 ring-primary/5' : 'border-zinc-200'} rounded-2xl py-3 px-4 text-sm flex items-center justify-between cursor-pointer transition-all`}
      >
        <div className="flex items-center gap-3">
          {selectedOption?.image_url && (
            <img 
              src={selectedOption.image_url} 
              alt="" 
              className="w-5 h-5 rounded-md object-cover border border-zinc-100"
            />
          )}
          <span className={selectedOption ? "text-zinc-900 font-medium" : "text-zinc-400"}>
            {selectedOption ? selectedOption.name : placeholder}
          </span>
        </div>
        <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && (
        <div className="absolute z-[60] w-full mt-2 bg-white rounded-2xl shadow-2xl border border-zinc-100 overflow-hidden animate-in fade-in zoom-in duration-200">
          <div className="p-3 border-b border-zinc-50">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
              <input 
                autoFocus
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-zinc-50 border border-zinc-100 rounded-xl py-2 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary/10 transition-all font-medium"
              />
            </div>
          </div>
          <div className="max-h-60 overflow-y-auto scrollbar-hide">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => (
                <div 
                  key={opt.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange(opt.id);
                    setIsOpen(false);
                    setSearch("");
                  }}
                  className="px-4 py-3 flex items-center justify-between hover:bg-primary/5 cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    {opt.image_url && (
                      <img 
                        src={opt.image_url} 
                        alt="" 
                        className="w-6 h-6 rounded-md object-cover border border-zinc-100" 
                      />
                    )}
                    <span className={`text-sm ${String(opt.id) === String(value) ? 'text-primary font-bold' : 'text-zinc-600 font-medium group-hover:text-zinc-900'}`}>
                      {opt.name}
                    </span>
                  </div>
                  {String(opt.id) === String(value) && (
                    <Check className="w-4 h-4 text-primary" />
                  )}
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-zinc-400 text-xs font-bold uppercase tracking-widest italic">
                No results found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
