import { Metadata } from 'next';
import { MedicineRepository } from '@/repositories/medicine.repository';
import { ShoppingCart, Heart, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import AddToCartBtn from '@/components/ecommerce/AddToCartBtn';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const medicine = await MedicineRepository.findById(parseInt(id));
  return {
    title: `${medicine?.name} - ${medicine?.brand} | PharmaNova`,
    description: medicine?.description?.substring(0, 160),
  };
}

export default async function MedicineDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const medicine = await MedicineRepository.findById(parseInt(id));

  if (!medicine) {
    return <div className="max-w-7xl mx-auto px-4 py-20 text-center text-zinc-500">Medicine not found.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col lg:flex-row gap-16">
        {/* Product Images */}
        <div className="flex-1 space-y-4">
          <div className="aspect-square bg-white rounded-3xl border border-zinc-100 flex items-center justify-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-zinc-50 to-transparent"></div>
            {/* Real image would go here */}
            <div className="text-zinc-300 font-bold text-6xl uppercase tracking-tighter opacity-20">PharmaNova</div>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-square bg-zinc-50 rounded-xl border border-zinc-100 cursor-pointer hover:border-medical-blue transition-colors"></div>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="flex-1">
          <div className="space-y-6">
            <nav className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
              <Link href="/medicines" className="hover:text-medical-blue transition-colors">Medicines</Link>
              <span>/</span>
              <span className="text-medical-blue">{medicine.dosage_form}</span>
            </nav>

            <div className="space-y-2">
              <h1 className="text-4xl font-bold text-zinc-900 tracking-tight">{medicine.name}</h1>
              <div className="flex items-center gap-4">
                <p className="text-lg text-zinc-600 font-medium">{medicine.generic_name}</p>
                <span className="px-3 py-1 bg-zinc-100 text-zinc-500 text-[10px] font-bold rounded-full border border-zinc-200 uppercase tracking-widest">
                  {medicine.brand}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-6 py-6 border-y border-zinc-100">
              <span className="text-3xl font-bold text-zinc-900">${medicine.price}</span>
              {medicine.prescription_required && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg border border-red-100">
                  <span className="text-[10px] font-bold uppercase tracking-widest leading-none">Prescription Required</span>
                </div>
              )}
            </div>

            <p className="text-zinc-600 leading-relaxed text-lg italic">
              {medicine.description || "No description available for this product."}
            </p>

            <div className="flex gap-4 pt-6">
              <AddToCartBtn medicine={medicine} />
              <button className="w-14 h-14 border border-zinc-200 rounded-full flex items-center justify-center text-zinc-400 hover:text-red-500 transition-colors">
                <Heart className="w-6 h-6" />
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-10 border-t border-zinc-100">
              <div className="flex flex-col items-center text-center gap-2">
                <ShieldCheck className="w-6 h-6 text-medical-blue" />
                <span className="text-xs font-bold uppercase tracking-tight text-zinc-900">100% Authentic</span>
              </div>
              <div className="flex flex-col items-center text-center gap-2">
                <Truck className="w-6 h-6 text-medical-blue" />
                <span className="text-xs font-bold uppercase tracking-tight text-zinc-900">Fast Delivery</span>
              </div>
              <div className="flex flex-col items-center text-center gap-2">
                <RotateCcw className="w-6 h-6 text-medical-blue" />
                <span className="text-xs font-bold uppercase tracking-tight text-zinc-900">Easy Returns</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Professional Details Section */}
      <div className="mt-20 space-y-12 bg-zinc-50 rounded-[40px] p-12 border border-zinc-100">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          <div className="space-y-4">
             <h3 className="text-xl font-bold text-zinc-900 tracking-tight">Information</h3>
             <p className="text-zinc-600 leading-relaxed">Consult your physician for complete medication details.</p>
          </div>
          <div className="space-y-4">
             <h3 className="text-xl font-bold text-zinc-900 tracking-tight">Dosage Form</h3>
             <div className="flex gap-2">
                <span className="px-4 py-2 bg-white rounded-xl border border-zinc-200 text-sm font-medium">{medicine.dosage_form}</span>
                <span className="px-4 py-2 bg-white rounded-xl border border-zinc-200 text-sm font-medium">{medicine.strength}</span>
             </div>
          </div>
          <div className="space-y-4">
             <h3 className="text-xl font-bold text-zinc-900 tracking-tight">Manufacturer</h3>
             <p className="text-zinc-600 font-medium">{medicine.manufacturer}</p>
             <p className="text-xs text-zinc-400">SKU: {medicine.sku} | Barcode: {medicine.barcode}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
