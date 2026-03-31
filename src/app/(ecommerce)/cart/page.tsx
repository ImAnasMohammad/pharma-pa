"use client";

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { updateQuantity, removeItem } from '@/store/slices/cartSlice';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, MapPin, Loader2, ShieldCheck, CreditCard } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { RootState } from '@/store';
import { useState, useEffect } from 'react';
import AddressCard from '@/components/ecommerce/AddressCard';
import AddressForm from '@/components/ecommerce/AddressForm';

export default function CartPage() {
  const { items, total } = useAppSelector((state: RootState) => state.cart);
  const dispatch = useAppDispatch();
  
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<any>(null);
  const [fetchingAddresses, setFetchingAddresses] = useState(true);

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    setFetchingAddresses(true);
    try {
      const res = await fetch('/api/addresses');
      if (res.ok) {
        const data = await res.json();
        setAddresses(data);
        const defaultAddr = data.find((a: any) => a.is_default);
        if (defaultAddr && !selectedAddressId) setSelectedAddressId(defaultAddr.id);
      }
    } catch (error) {
      console.error('Failed to fetch addresses');
    } finally {
      setFetchingAddresses(false);
    }
  };

  const handleDeleteAddress = async (id: number) => {
    if (!confirm('Are you sure you want to delete this address?')) return;
    try {
      const res = await fetch(`/api/addresses?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchAddresses();
        if (selectedAddressId === id) setSelectedAddressId(null);
      }
    } catch (error) {
      alert('Failed to delete address');
    }
  };

  const handleSaveAddress = async (data: any) => {
    try {
      const method = editingAddress ? 'PUT' : 'POST';
      const body = editingAddress ? { ...data, id: editingAddress.id } : data;
      
      const res = await fetch('/api/addresses', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        await fetchAddresses();
        setShowAddressForm(false);
        setEditingAddress(null);
      }
    } catch (error) {
      alert('Failed to save address');
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-32 flex flex-col items-center text-center">
        <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center mb-10 shadow-inner">
           <ShoppingBag className="w-8 h-8 text-zinc-300" />
        </div>
        <h1 className="text-3xl font-serif text-zinc-900 mb-4">Your sanctuary is empty.</h1>
        <p className="text-zinc-500 max-w-sm mb-12 text-sm leading-relaxed">Discover our curated collection of pharmaceuticals and wellness essentials.</p>
        <Link 
          href="/medicines" 
          className="bg-zinc-900 text-white px-10 py-4 rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-xl active:scale-95"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      {showAddressForm && (
        <AddressForm 
          initialData={editingAddress} 
          onSave={handleSaveAddress} 
          onCancel={() => { setShowAddressForm(false); setEditingAddress(null); }} 
        />
      )}

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-20">
        {/* Progress Indicator - Minimal Luxury */}
        <div className="max-w-xl mx-auto mb-16 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex items-center justify-between relative px-2">
            <div className="absolute top-5 left-0 w-full h-[1px] bg-zinc-100 z-0" />
            
            {[
              { id: 'CART', label: 'Bag', num: '01' },
              { id: 'REVIEW', label: 'Review', num: '02' },
              { id: 'PAYMENT', label: 'Settlement', num: '03' }
            ].map((s, i) => {
              const isActive = s.id === 'CART';
              
              return (
                <div key={s.id} className="relative z-10 flex flex-col items-center gap-4 group">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-700 ring-8 ring-white ${
                    isActive ? "bg-medical-blue text-white shadow-xl shadow-medical-blue/20" : "bg-white text-zinc-300 border border-zinc-100 group-hover:border-zinc-200"
                  }`}>
                    <span className="text-[10px] font-serif italic font-bold">{s.num}</span>
                  </div>
                  <span className={`text-[8px] font-black uppercase tracking-[0.2em] transition-colors duration-500 ${isActive ? "text-medical-blue" : "text-zinc-400"}`}>
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6 pb-6 border-b border-zinc-100">
          <div>
            <h1 className="text-3xl lg:text-4xl font-serif text-zinc-900 tracking-tight">Shopping Bag</h1>
            <p className="text-[10px] font-black text-medical-blue uppercase tracking-widest mt-2 opacity-60">Luxury Pharmaceutical Cart</p>
          </div>
          <p className="text-[9px] font-black text-zinc-400 uppercase tracking-[0.2em] bg-zinc-50 px-4 py-2 rounded-full border border-zinc-100">
            Step 1 of 3
          </p>
        </div>
        
        <div className="flex flex-col xl:flex-row gap-16 items-start">
          <div className="flex-1 w-full space-y-20">
            {/* Step 1: Items */}
            <section className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-700">
              <h2 className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em] flex items-center gap-3">
                <div className="w-1 h-1 rounded-full bg-medical-blue"></div>
                Selected Portals
              </h2>
              <div className="space-y-4">
                {items.map((item: any) => (
                  <div key={item.id} className="bg-zinc-50/30 rounded-[2rem] p-5 border border-zinc-100/50 flex flex-col sm:flex-row gap-6 items-center group transition-all duration-300 hover:bg-white hover:shadow-xl hover:shadow-zinc-200/50">
                    <div className="w-20 h-20 bg-white rounded-2xl flex-shrink-0 flex items-center justify-center p-3 border border-zinc-100 relative overflow-hidden shadow-sm">
                      {item.image_url ? (
                        <Image src={item.image_url} alt={item.name} fill className="object-contain p-2 group-hover:scale-110 transition-transform duration-500" />
                      ) : (
                        <ShoppingBag className="w-6 h-6 text-zinc-100" />
                      )}
                    </div>
                    <div className="flex-1 text-center sm:text-left">
                      <p className="text-[8px] font-black text-medical-blue uppercase tracking-widest mb-1 opacity-60">{item.brand}</p>
                      <h3 className="text-lg font-bold text-zinc-900 leading-tight">{item.name}</h3>
                      <p className="text-lg font-bold text-zinc-900 mt-1 md:hidden font-serif">₹{item.price}</p>
                    </div>
                    <div className="flex items-center gap-4 bg-white rounded-xl px-2.5 py-1.5 border border-zinc-100 shadow-sm">
                      <button onClick={() => dispatch(updateQuantity({ id: item.id, quantity: Math.max(1, item.quantity - 1) }))} className="w-8 h-8 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 hover:text-zinc-900 transition-all active:scale-90">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-bold text-sm w-5 text-center text-zinc-900">{item.quantity}</span>
                      <button onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))} className="w-8 h-8 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 hover:text-zinc-900 transition-all active:scale-90">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="hidden md:block text-right min-w-[120px]">
                      <p className="text-lg font-bold text-zinc-900 font-serif">₹{(item.price * item.quantity).toFixed(2)}</p>
                      <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-[0.1em]">₹{item.price}/unit</p>
                    </div>
                    <button onClick={() => dispatch(removeItem(item.id))} className="p-3 text-zinc-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all active:scale-90">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Step 2: Shipping Port */}
            <section className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-700 delay-150">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h2 className="text-2xl font-serif text-zinc-900 tracking-tight">Shipping Port</h2>
                  <p className="text-[10px] font-black text-medical-blue uppercase tracking-widest mt-1 opacity-60">Define your primary delivery target</p>
                </div>
                <button 
                  onClick={() => setShowAddressForm(true)}
                  className="inline-flex items-center gap-2.5 bg-zinc-900 text-white px-7 py-3.5 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all active:scale-95 shadow-xl shadow-zinc-200"
                >
                  <Plus className="w-3.5 h-3.5" /> Add New Port
                </button>
              </div>

              {fetchingAddresses ? (
                <div className="flex flex-col items-center justify-center py-20 bg-zinc-50/30 rounded-[2rem] border border-zinc-100 border-dashed">
                  <Loader2 className="w-6 h-6 text-zinc-200 animate-spin mb-3" />
                  <p className="text-[9px] font-bold text-zinc-300 uppercase tracking-widest">Retrieving stored coordinates...</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {addresses.map((addr) => (
                    <AddressCard 
                      key={addr.id}
                      address={addr}
                      isSelected={selectedAddressId === addr.id}
                      onSelect={() => setSelectedAddressId(addr.id)}
                      onEdit={() => { setEditingAddress(addr); setShowAddressForm(true); }}
                      onDelete={() => handleDeleteAddress(addr.id)}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Order Summary - Light Blue Luxury Theme (Synced) */}
          <aside className="w-full xl:w-[400px] sticky top-24 animate-in fade-in slide-in-from-right-4 duration-700">
            <div className="bg-medical-blue/[0.03] rounded-[2.5rem] p-8 lg:p-10 border border-medical-blue/10 space-y-10 shadow-xl shadow-medical-blue/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-medical-blue/10 blur-[100px] -mr-20 -mt-20 pointer-events-none" />
              
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                   <h2 className="text-xl font-serif text-zinc-900">Bag Summary</h2>
                   <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center border border-medical-blue/10 shadow-sm">
                      <ShieldCheck className="w-4 h-4 text-medical-blue" />
                   </div>
                </div>
                
                <div className="space-y-4 max-h-52 overflow-y-auto custom-scrollbar pr-3">
                  {items.map(item => (
                    <div key={`summary-${item.id}`} className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <p className="text-sm font-bold text-zinc-900 line-clamp-1">{item.name}</p>
                        <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest mt-0.5">Qty: {item.quantity} • {item.brand}</p>
                      </div>
                      <span className="text-sm font-bold text-zinc-900 font-serif whitespace-nowrap">₹{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-5 pt-6 border-t border-zinc-100">
                <div className="flex justify-between items-center text-zinc-500">
                   <span className="text-[9px] font-black uppercase tracking-[0.2em]">Bag Subtotal</span>
                   <span className="text-base font-serif text-zinc-900">₹{total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                   <span className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400">Shipping</span>
                   <span className="text-[8px] font-black uppercase tracking-[0.2em] text-medical-blue bg-medical-blue/10 px-2.5 py-1.5 rounded-full border border-medical-blue/20">Complimentary</span>
                </div>
                <div className="flex justify-between items-end pt-5 border-t border-zinc-100">
                   <span className="text-xs font-black uppercase tracking-[0.2em] mb-1.5 text-zinc-900">Total Settlement</span>
                   <span className="text-3xl font-serif text-medical-blue">₹{total.toFixed(2)}</span>
                </div>
              </div>

              <div className="space-y-6">
                <Link 
                  href={selectedAddressId ? `/checkout?address_id=${selectedAddressId}&step=REVIEW` : "#"} 
                  className={`w-full py-5 rounded-full font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-4 transition-all active:scale-95 shadow-xl ${
                    selectedAddressId 
                    ? "bg-medical-blue text-white hover:bg-zinc-900 shadow-medical-blue/20" 
                    : "bg-zinc-100 text-zinc-300 cursor-not-allowed"
                  }`}
                  onClick={(e) => !selectedAddressId && e.preventDefault()}
                >
                  Confirm & Review <ArrowRight className="w-5 h-5" />
                </Link>
                
                <div className="flex flex-col items-center gap-3 pt-3 opacity-40">
                  <p className="text-[7px] font-black uppercase tracking-[0.4em] text-center text-zinc-400">Boutique Standards Verified</p>
                  <div className="flex gap-2">
                     {[1,2,3].map(i => <div key={i} className="w-1 h-1 rounded-full bg-medical-blue"></div>)}
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
