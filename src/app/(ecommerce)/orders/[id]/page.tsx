"use client";

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { 
  CheckCircle2, 
  Truck, 
  Package, 
  MapPin, 
  ShoppingBag, 
  ShieldCheck, 
  ArrowLeft,
  Loader2,
  Clock
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function OrderTrackingPage() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const isSuccess = searchParams.get('success') === 'true';
  
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/orders/${id}`);
        if (res.ok) {
          const data = await res.json();
          setOrder(data);
        }
      } catch (error) {
        console.error('Failed to fetch order');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50/30 gap-6">
        <Loader2 className="w-10 h-10 text-medical-blue animate-spin" />
        <p className="text-[9px] font-black text-zinc-400 uppercase tracking-[0.4em]">Synchronizing Manifest...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50/30 p-6 text-center">
        <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mb-8">
           <ShoppingBag className="w-6 h-6 text-zinc-300" />
        </div>
        <h1 className="text-2xl font-serif text-zinc-900 mb-4">Manifest Not Found</h1>
        <p className="text-zinc-500 max-w-xs mb-10 text-sm">We couldn't locate the order details you're looking for our secure registry.</p>
        <Link href="/medicines" className="bg-zinc-900 text-white px-10 py-4 rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-black transition-all">
          Return to Boutique
        </Link>
      </div>
    );
  }

  const steps = [
    { id: 'pending', label: 'Order Received', icon: Package, description: 'Manifest logged in our secure vault.' },
    { id: 'processing', label: 'Prep', icon: ShieldCheck, description: 'Specialists preparing clinical items.' },
    { id: 'shipped', label: 'In Transit', icon: Truck, description: 'Moving through our logistics network.' },
    { id: 'delivered', label: 'Delivered', icon: CheckCircle2, description: 'Order reached target destination.' }
  ];

  const currentStatusIndex = steps.findIndex(s => s.id === order.status);
  const statusIndex = currentStatusIndex === -1 ? 0 : currentStatusIndex;

  return (
    <div className="bg-zinc-50/30 min-h-screen pb-32">
      {/* Top Banner for Success */}
      {isSuccess && (
        <div className="bg-medical-blue text-white py-3 text-center animate-in slide-in-from-top duration-700">
           <p className="text-[9px] font-black uppercase tracking-[0.4em]">Success: Secure Order Protocol Initialized</p>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-6 pt-16 lg:pt-20 space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10 border-b border-zinc-100">
           <div>
              <div className="flex items-center gap-4 mb-4">
                 <Link href="/medicines" className="w-9 h-9 rounded-xl bg-white border border-zinc-100 flex items-center justify-center text-zinc-400 hover:text-zinc-900 transition-all">
                    <ArrowLeft className="w-4 h-4" />
                 </Link>
                 <span className="text-[9px] font-black text-medical-blue uppercase tracking-[0.2em] bg-medical-blue/10 px-4 py-1.5 rounded-full border border-medical-blue/20">
                    Manifest ID: #{order.id}
                 </span>
              </div>
              <h1 className="text-3xl lg:text-4xl font-serif text-zinc-900 tracking-tight">Track Your Shipment</h1>
              <p className="text-sm text-zinc-400 mt-1 font-medium italic opacity-70">High-Performance Logistics Registry</p>
           </div>
           <div className="text-left md:text-right space-y-1">
              <p className="text-[9px] font-black text-zinc-300 uppercase tracking-widest">Ordered On</p>
              <p className="text-lg font-bold text-zinc-900">{new Date(order.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
           </div>
        </div>

        {/* Tracking Timeline - Editorial Style */}
        <section className="bg-white rounded-[2.5rem] p-8 lg:p-12 border border-zinc-100 shadow-xl shadow-zinc-200/30">
           <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 relative">
              {/* Connector Line */}
              <div className="hidden lg:block absolute top-7 left-10 right-10 h-[1px] bg-zinc-100 z-0" />
              
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isCompleted = index <= statusIndex;
                const isCurrent = index === statusIndex;
                const stepNum = `0${index + 1}`;
                
                return (
                  <div key={step.id} className="relative z-10 flex lg:flex-col items-start lg:items-center text-left lg:text-center gap-6 lg:gap-6">
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-700 ring-8 ring-white ${
                      isCompleted 
                      ? "bg-medical-blue text-white shadow-xl shadow-medical-blue/20" 
                      : "bg-white text-zinc-200 border border-zinc-100"
                    } ${isCurrent ? "scale-110" : "scale-100"}`}>
                      {isCompleted && !isCurrent ? <CheckCircle2 className="w-5 h-5" /> : <span className="text-[12px] font-serif italic font-bold">{stepNum}</span>}
                    </div>
                    <div className="space-y-1.5 pt-1 lg:pt-0">
                       <div className="flex items-center lg:justify-center gap-2">
                          <Icon className={`w-3 h-3 ${isCompleted ? "text-medical-blue" : "text-zinc-300"}`} />
                          <h3 className={`text-base font-bold ${isCompleted ? "text-zinc-900" : "text-zinc-200"}`}>{step.label}</h3>
                       </div>
                       <p className="text-[10px] text-zinc-400 leading-relaxed max-w-[160px] mx-auto opacity-80">{step.description}</p>
                    </div>
                  </div>
                );
              })}
           </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
           {/* Order Items */}
           <div className="lg:col-span-2 space-y-8">
              <h2 className="text-[9px] font-black text-zinc-400 uppercase tracking-[0.4em] flex items-center gap-4">
                 <div className="w-1.5 h-1.5 rounded-full bg-medical-blue" />
                 Itemized Manifest
              </h2>
              <div className="bg-white rounded-[2rem] border border-zinc-100 overflow-hidden shadow-sm">
                 <div className="divide-y divide-zinc-50">
                    {order.items?.map((item: any) => (
                      <div key={item.id} className="p-6 flex items-center gap-6 group hover:bg-zinc-50/50 transition-colors">
                         <div className="w-16 h-16 bg-zinc-50 rounded-xl flex items-center justify-center p-2.5 border border-zinc-100 relative grayscale group-hover:grayscale-0 transition-all duration-500">
                           {item.image_url ? (
                             <Image src={item.image_url} alt={item.medicine_name} fill className="object-contain p-2" />
                           ) : (
                             <ShoppingBag className="w-6 h-6 text-zinc-200" />
                           )}
                         </div>
                         <div className="flex-1">
                            <p className="text-[8px] font-black text-medical-blue uppercase tracking-widest mb-1 opacity-60">SKU: {item.sku || 'PENDING'}</p>
                            <h4 className="text-lg font-bold text-zinc-900">{item.medicine_name}</h4>
                            <p className="text-[11px] font-medium text-zinc-400 mt-0.5">Quantity: {item.quantity}</p>
                         </div>
                         <div className="text-right">
                           <p className="text-lg font-bold text-zinc-900 font-serif">₹{(item.price * item.quantity).toFixed(2)}</p>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
           </div>

           {/* Shipment Info - Synced with Summary Card */}
           <div className="space-y-8">
              <h2 className="text-[9px] font-black text-zinc-400 uppercase tracking-[0.4em] flex items-center gap-4">
                 <div className="w-1.5 h-1.5 rounded-full bg-medical-blue" />
                 Target Port
              </h2>
              <div className="bg-zinc-950 text-white rounded-[2.5rem] p-9 space-y-8 relative overflow-hidden shadow-2xl">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-medical-blue/20 blur-[80px] -mr-16 -mt-16" />
                 
                 <div className="space-y-6">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                       <MapPin className="w-4 h-4 text-medical-blue" />
                    </div>
                    <div>
                       <h3 className="text-xl font-bold font-serif mb-2">{order.shipping_name}</h3>
                       <p className="text-zinc-400 leading-relaxed text-sm opacity-80">
                          {order.line1}<br />
                          {order.line2 && <>{order.line2}<br /></>}
                          {order.district}, {order.state} - {order.pincode}
                       </p>
                       <p className="text-medical-blue font-bold mt-5 flex items-center gap-3 text-sm">
                          <Clock className="w-3.5 h-3.5 opacity-50" /> {order.shipping_phone}
                       </p>
                    </div>
                 </div>

                 <div className="pt-6 border-t border-white/10 space-y-4">
                    <div className="flex justify-between items-center text-zinc-500 text-sm">
                       <span className="text-[9px] font-black uppercase tracking-widest">Settlement</span>
                       <span className="font-serif text-white">₹{order.total_amount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-medical-blue">
                       <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Method</span>
                       <span className="text-[8px] font-black uppercase tracking-[0.1em] bg-medical-blue/10 px-2.5 py-1 rounded-full border border-medical-blue/20">Hand-to-Hand Exchange</span>
                    </div>
                 </div>

                 <div className="pt-6 flex justify-center opacity-30">
                    <div className="flex gap-2.5">
                       {[1,2,3].map(i => <div key={i} className="w-1 h-1 rounded-full bg-white"></div>)}
                    </div>
                 </div>
              </div>

              <div className="bg-medical-blue/[0.03] border border-medical-blue/10 rounded-[2rem] p-6 text-center space-y-3">
                 <ShieldCheck className="w-5 h-5 text-medical-blue mx-auto mb-1 opacity-50" />
                 <p className="text-[8px] font-black text-zinc-900 uppercase tracking-widest">Secure Protocol Enabled</p>
                 <p className="text-[8px] text-zinc-400 leading-relaxed uppercase tracking-[0.1em] opacity-80">Data encrypted following standard pharmaceutical boutique security measures.</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
