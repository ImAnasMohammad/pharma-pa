import { Mail, Instagram, Twitter, Facebook } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-zinc-100 pt-32 pb-12 overflow-hidden mt-20 print-hidden">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-4 gap-16 mb-24">
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-medical-blue rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-medical-blue/20">P</div>
            <span className="text-2xl font-black text-zinc-900 tracking-tighter">PharmaNova</span>
          </div>
          <p className="text-zinc-500 font-medium leading-relaxed max-w-xs">
            Redefining pharmaceutical care through technology and trust. Your premium health partner, available 24/7.
          </p>
          <div className="flex gap-4">
            {[Instagram, Twitter, Facebook].map((Icon, i) => (
              <a key={i} href="#" className="w-10 h-10 rounded-full bg-zinc-50 flex items-center justify-center text-zinc-400 hover:bg-medical-blue hover:text-white transition-all">
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        {[
          { title: "Company", links: ["About Us", "Our Branches", "Pharmacy Team", "Quality Control"] },
          { title: "Customer Care", links: ["Help Center", "Order Tracking", "Prescription Guide", "Refund Policy"] },
          { title: "Shop Categories", links: ["Vitamins", "Skincare", "First Aid", "Orthopedics"] }
        ].map((section, i) => (
          <div key={i} className="space-y-8">
            <h4 className="text-sm font-black text-zinc-900 uppercase tracking-widest border-b border-zinc-100 pb-4">{section.title}</h4>
            <ul className="space-y-4">
              {section.links.map(link => (
                <li key={link}>
                  <Link href="#" className="text-zinc-500 font-bold hover:text-medical-blue transition-colors text-sm">{link}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-12 border-t border-zinc-100 flex flex-col md:flex-row justify-between items-center gap-8">
        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">© 2026 PharmaNova. All Rights Reserved.</p>
        <div className="flex gap-8">
          {["Privacy Policy", "Terms of Service", "Cookie Settings"].map(p => (
            <Link key={p} href="#" className="text-[10px] font-black text-zinc-400 hover:text-medical-blue uppercase tracking-widest">{p}</Link>
          ))}
        </div>
        <div className="flex items-center gap-6 grayscale opacity-30 hover:grayscale-0 hover:opacity-100 transition-all cursor-crosshair">
          <span className="font-black text-xl text-zinc-900 italic uppercase">Visa</span>
          <span className="font-black text-xl text-zinc-900 italic uppercase">Master</span>
          <span className="font-black text-xl text-zinc-900 italic uppercase">G-Pay</span>
        </div>
      </div>
    </footer>
  );
}
