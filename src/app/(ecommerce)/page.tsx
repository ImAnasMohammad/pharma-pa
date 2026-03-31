import { CategoryRepository } from "@/repositories/category.repository";
import { SliderRepository } from "@/repositories/slider.repository";
import { MedicineRepository } from "@/repositories/medicine.repository";
import { 
  ArrowRight, 
  MapPin
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import HeroSlider from "@/components/ecommerce/HeroSlider";

export default async function Home() {
  const [categories, sliders, medicines] = await Promise.all([
    CategoryRepository.findRootCategories(),
    SliderRepository.findAllActive(),
    MedicineRepository.search("", undefined, undefined)
  ]);

  return (
    <div className="flex flex-col gap-0 pb-0 overflow-hidden bg-white selection:bg-zinc-900 selection:text-white">
      
      {/* 1. HERO SLIDER SECTION */}
      <HeroSlider sliders={sliders} />

      {/* 2. THE COLLECTIONS - LUXURY GRID */}
      <section className="py-40 px-6 max-w-7xl mx-auto w-full">
         <div className="text-center mb-24 max-w-2xl mx-auto">
            <span className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.5em] mb-6 block">Our Departments</span>
            <h2 className="font-serif text-5xl lg:text-6xl text-zinc-900 tracking-tight leading-none mb-8">
               Curated <span className="italic">Essentials.</span>
            </h2>
            <div className="w-20 h-[1px] bg-zinc-200 mx-auto" />
         </div>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {categories.slice(0, 3).map((cat, i) => (
               <Link 
                  key={cat.id} 
                  href={`/categories/${cat.id}`}
                  className="group relative aspect-[3/4] overflow-hidden rounded-[2.5rem]"
               >
                  <div className="absolute inset-0 bg-zinc-950/10 group-hover:bg-zinc-950/30 transition-all duration-700 z-10" />
                  <Image 
                    src={`https://images.unsplash.com/photo-${i === 0 ? "1584362924245-483a936649f7" : i === 1 ? "1550505393-5c50e1c0b06b" : "1547489432-cf93fa6c71ee"}?auto=format&fit=crop&q=80&w=800`} 
                    alt={cat.name} 
                    fill 
                    className="object-cover group-hover:scale-110 transition-transform duration-1000"
                  />
                  <div className="absolute inset-0 z-20 flex flex-col justify-end p-12 text-white">
                     <h3 className="font-serif text-3xl mb-2">{cat.name}</h3>
                     <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-0 group-hover:opacity-100 transition-all transform translate-y-4 group-hover:translate-y-0">Explore Lookbook</p>
                  </div>
               </Link>
            ))}
         </div>
      </section>


      {/* 4. BRAND STORY / QUOTE SECTION */}
      <section className="py-60 px-6 bg-zinc-900 relative overflow-hidden">
         <div className="absolute top-[-10%] right-[-5%] w-[40rem] h-[40rem] bg-medical-blue/10 blur-[150px] rounded-full" />
         <div className="max-w-4xl mx-auto text-center relative z-10">
            <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.6em] mb-12 block">The Philosophy</span>
            <h2 className="font-serif text-5xl lg:text-7xl text-white tracking-tight leading-[1.1] mb-12">
               "True luxury is found in <br />
               <span className="italic text-zinc-400">absolute well-being.</span>"
            </h2>
            <p className="text-zinc-500 font-medium text-lg leading-relaxed max-w-xl mx-auto mb-16">
               PharmaNova was born from the desire to merge pharmaceutical precision with the elegance of a luxury lifestyle experience.
            </p>
            <div className="flex items-center justify-center gap-8 border-t border-white/10 pt-16">
               <div className="text-left">
                  <p className="font-serif text-white text-xl">Dr. Elias Vance</p>
                  <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mt-1">Chief Pharmacist</p>
               </div>
            </div>
         </div>
      </section>

      {/* 5. LOCATIONS / SERVICE MAPPING */}
      <section className="py-40 px-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
         <div className="relative aspect-[4/5] rounded-[3rem] overflow-hidden">
            <Image 
               src="https://images.unsplash.com/photo-1576091160550-2173bdb999ef?auto=format&fit=crop&q=80&w=2670" 
               alt="Our Facility" 
               fill 
               className="object-cover"
            />
            <div className="absolute bottom-12 right-12 glassmorphism p-8 rounded-[2rem] border-white/20">
               <MapPin className="w-8 h-8 text-zinc-900 mb-4" />
               <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">Main Atelier</p>
               <p className="text-sm font-bold text-zinc-900">Fifth Avenue, Manhattan</p>
            </div>
         </div>
         <div className="space-y-12">
            <div>
               <span className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.4em] mb-6 block">Our Presence</span>
               <h2 className="font-serif text-5xl text-zinc-900 tracking-tight leading-none">Luxury Care, <br /><span className="italic">Delivered to You.</span></h2>
            </div>
            
            <div className="space-y-10">
               {[
                  { title: "NYC Prime Delivery", desc: "Same-day delivery within Manhattan and Brooklyn for all priority prescriptions." },
                  { title: "Personal Concierge", desc: "Speak with our lead pharmacists via a private secure line for tailor-made wellness plans." },
                  { title: "Refined Experience", desc: "Every order is packaged with the care of a high-end luxury piece, ensuring absolute discretion." }
               ].map((item, i) => (
                  <div key={i} className="flex gap-8 group">
                     <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center border border-zinc-100 rounded-2xl group-hover:bg-zinc-900 group-hover:text-white transition-all font-serif italic text-xl">
                        {i+1}
                     </div>
                     <div>
                        <h4 className="text-sm font-black text-zinc-900 uppercase tracking-widest mb-2">{item.title}</h4>
                        <p className="text-zinc-500 text-sm font-medium leading-relaxed">{item.desc}</p>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      </section>

      {/* 6. NEWSLETTER - SOPHISTICATED EDITORIAL LOOK */}
      <section className="py-40 px-6 border-t border-zinc-100">
         <div className="max-w-7xl mx-auto bg-zinc-900 rounded-[4rem] p-16 lg:p-32 flex flex-col lg:flex-row items-center justify-between gap-16 relative overflow-hidden">
            <div className="relative z-10 max-w-md">
               <h2 className="font-serif text-5xl lg:text-6xl text-white tracking-tighter leading-none mb-8">
                  Join the <br /><span className="italic text-zinc-400">Inner Circle.</span>
               </h2>
               <p className="text-zinc-400 font-medium text-lg leading-relaxed">
                  Receive curated health insights and early access to our seasonal wellness releases.
               </p>
            </div>
            
            <div className="relative z-10 w-full max-w-lg">
               <form className="flex flex-col gap-6">
                  <input 
                     type="email" 
                     placeholder="your-email@luxury.com" 
                     className="bg-transparent border-b border-white/20 py-6 outline-none font-serif text-2xl text-white placeholder:text-white/20 focus:border-white transition-all"
                  />
                  <button className="self-start text-white text-xs font-black uppercase tracking-[0.4em] flex items-center gap-4 group">
                     Apply for Access
                     <span className="w-12 h-12 bg-white text-zinc-900 rounded-full flex items-center justify-center group-hover:translate-x-2 transition-transform">
                        <ArrowRight className="w-5 h-5" />
                     </span>
                  </button>
               </form>
            </div>
            
            <div className="absolute bottom-[-10%] right-[-5%] w-96 h-96 bg-white/5 blur-[80px] rounded-full" />
         </div>
      </section>
    </div>
  );
}
