"use client";

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { clearCart } from '@/store/slices/cartSlice';
import { ShieldCheck, CreditCard, Truck, CheckCircle2, Plus, MapPin, ArrowRight, Loader2, ShoppingBag } from 'lucide-react';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import AddressCard from '@/components/ecommerce/AddressCard';
import AddressForm from '@/components/ecommerce/AddressForm';

function CheckoutContent() {
  const { items, total } = useAppSelector((state) => state.cart);
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  
  const [isOrdered, setIsOrdered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<any>(null);
  const [fetchingAddresses, setFetchingAddresses] = useState(true);
  const [currentStep, setCurrentStep] = useState<'ADDRESS' | 'REVIEW' | 'PAYMENT'>('ADDRESS');

  useEffect(() => {
    const addrId = searchParams.get('address_id');
    const step = searchParams.get('step') as any;
    
    if (addrId) setSelectedAddressId(parseInt(addrId));
    if (step && ['ADDRESS', 'REVIEW', 'PAYMENT'].includes(step)) setCurrentStep(step);
    
    fetchAddresses();
  }, [searchParams]);

  const fetchAddresses = async () => {
    setFetchingAddresses(true);
    try {
      const res = await fetch('/api/addresses');
      if (res.ok) {
        const data = await res.json();
        setAddresses(data);
      }
    } catch (error) {
      console.error('Failed to fetch addresses');
    } finally {
      setFetchingAddresses(false);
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

  const handlePlaceOrder = async () => {
    if (items.length === 0) return;
    if (!selectedAddressId) {
      alert('Please select a shipping address');
      return;
    }
    
    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order: {
            total_amount: total,
            order_type: 'online',
            status: 'pending',
            address_id: selectedAddressId
          },
          items: items.map(item => ({
            medicine_id: item.id,
            quantity: item.quantity,
            price: item.price
          }))
        })
      });

      if (!res.ok) throw new Error('Failed to place order');
      const orderData = await res.json();
      
      setIsOrdered(true);
      dispatch(clearCart());
      
      if (orderData.id) {
        window.location.href = `/orders/${orderData.id}?success=true`;
      }
    } catch (error) {
      alert('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectedAddress = addresses.find(a => a.id === selectedAddressId);

  return (
    <div className="bg-zinc-50/30 min-h-screen">
      {showAddressForm && (
        <AddressForm 
          initialData={editingAddress} 
          onSave={handleSaveAddress} 
          onCancel={() => { setShowAddressForm(false); setEditingAddress(null); }} 
        />
      )}

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-16">
        {/* Progress Indicator - Minimal Luxury */}
        <div className="max-w-xl mx-auto mb-16 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex items-center justify-between relative px-2">
            <div className="absolute top-5 left-0 w-full h-[1px] bg-zinc-100 z-0" />
            <div 
              className="absolute top-5 left-0 h-[1px] bg-medical-blue z-0 transition-all duration-700" 
              style={{ width: currentStep === 'REVIEW' ? '50%' : currentStep === 'PAYMENT' ? '100%' : '0%' }}
            />
            
            {[
              { id: 'ADDRESS', label: 'Port', num: '01' },
              { id: 'REVIEW', label: 'Review', num: '02' },
              { id: 'PAYMENT', label: 'Settlement', num: '03' }
            ].map((s, i) => {
              const isActive = currentStep === s.id;
              const isPast = (currentStep === 'REVIEW' && s.id === 'ADDRESS') || (currentStep === 'PAYMENT' && (s.id === 'ADDRESS' || s.id === 'REVIEW'));
              
              return (
                <div key={s.id} className="relative z-10 flex flex-col items-center gap-4 group">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-700 ring-8 ring-white ${
                    isActive ? "bg-medical-blue text-white shadow-xl shadow-medical-blue/20" : isPast ? "bg-medical-blue text-white shadow-lg shadow-medical-blue/10" : "bg-white text-zinc-300 border border-zinc-100"
                  }`}>
                    {isPast && !isActive ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-[10px] font-serif italic font-bold">{s.num}</span>}
                  </div>
                  <span className={`text-[8px] font-black uppercase tracking-[0.2em] transition-colors duration-500 ${isActive || isPast ? "text-medical-blue" : "text-zinc-400"}`}>
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col xl:flex-row gap-16 items-start">
          <div className="flex-1 w-full space-y-12 animate-in fade-in slide-in-from-left-4 duration-500">
            
            {currentStep === 'ADDRESS' && (
              <section className="space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-serif text-zinc-900 tracking-tight">Delivery Address</h2>
                    <p className="text-[10px] font-black text-medical-blue uppercase tracking-widest mt-1 opacity-60">Where should we deliver your essentials?</p>
                  </div>
                  <button 
                    onClick={() => setShowAddressForm(true)}
                    className="inline-flex items-center gap-2.5 bg-zinc-900 text-white px-7 py-3.5 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all active:scale-95 shadow-xl shadow-zinc-200"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add New
                  </button>
                </div>

                {fetchingAddresses ? (
                  <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border border-zinc-100 border-dashed">
                    <Loader2 className="w-6 h-6 text-zinc-200 animate-spin mb-3" />
                    <p className="text-[9px] font-bold text-zinc-300 uppercase tracking-widest">Retrieving stored addresses...</p>
                  </div>
                ) : addresses.length === 0 ? (
                  <div className="text-center py-16 bg-white rounded-[2rem] border border-zinc-100 border-dashed space-y-6">
                     <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mx-auto">
                        <MapPin className="w-8 h-8 text-zinc-300" />
                     </div>
                     <div className="space-y-2">
                       <p className="font-bold text-zinc-900 text-base">No Shipping Addresses Found</p>
                       <p className="text-sm text-zinc-500 max-w-xs mx-auto">Please add a shipping address to proceed with your medical-grade delivery.</p>
                     </div>
                     <button 
                      onClick={() => setShowAddressForm(true)}
                      className="bg-medical-blue text-white px-8 py-4 rounded-full font-black text-[10px] uppercase tracking-widest shadow-xl shadow-medical-blue/20 active:scale-95"
                     >
                       Add Your First Address
                     </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-5">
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
                
                {selectedAddressId && (
                  <button 
                    onClick={() => setCurrentStep('REVIEW')}
                    className="w-full bg-medical-blue text-white py-6 rounded-3xl font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-4 hover:bg-zinc-900 transition-all shadow-xl shadow-medical-blue/20 active:scale-95 mt-12"
                  >
                    Continue to Review <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </section>
            )}

            {currentStep === 'REVIEW' && (
              <section className="space-y-10">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-8">
                  <div>
                    <h2 className="text-2xl font-serif text-zinc-900 tracking-tight">Review Order</h2>
                    <p className="text-[10px] font-black text-medical-blue uppercase tracking-widest mt-1 opacity-60">Final verification of your pharmaceutical portal</p>
                  </div>
                </div>

                <div className="bg-white rounded-[2.5rem] p-8 lg:p-10 border border-zinc-100 shadow-sm space-y-10">
                  <div className="flex items-start gap-8">
                    <div className="w-16 h-16 bg-medical-blue/5 text-medical-blue rounded-[1.5rem] flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-zinc-300 uppercase tracking-[0.2em] mb-2">Destination Coordinate</p>
                      <h3 className="text-xl font-bold text-zinc-900 mb-1">{selectedAddress?.name}</h3>
                      <p className="text-zinc-500 text-base max-w-xl leading-relaxed">{selectedAddress?.line1}, {selectedAddress?.city}, {selectedAddress?.state} - {selectedAddress?.pincode}</p>
                      <div className="flex items-center gap-3 mt-4 text-zinc-900 font-bold text-sm">
                         <div className="w-1.5 h-1.5 rounded-full bg-medical-blue"></div>
                         {selectedAddress?.phone}
                      </div>
                    </div>
                  </div>
                  
                  <div className="h-px bg-zinc-50"></div>

                  <div className="space-y-6">
                    <p className="text-[9px] font-black text-zinc-300 uppercase tracking-[0.2em]">Itemized Manifest</p>
                    <div className="grid grid-cols-1 gap-6">
                      {items.map(item => (
                        <div key={`review-${item.id}`} className="flex items-center justify-between group">
                          <div className="flex items-center gap-6">
                            <div className="w-14 h-14 bg-zinc-50 rounded-xl flex items-center justify-center border border-zinc-100 group-hover:bg-white transition-colors shadow-sm">
                               <ShieldCheck className="w-5 h-5 text-zinc-200" />
                            </div>
                            <div>
                               <p className="text-lg font-bold text-zinc-900">{item.name}</p>
                               <p className="text-[9px] font-black text-zinc-400 uppercase tracking-[0.1em] mt-0.5">{item.brand} • Qty {item.quantity}</p>
                            </div>
                          </div>
                          <span className="text-xl font-bold text-zinc-900 font-serif">₹{(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex pt-6">
                  <button 
                    onClick={() => setCurrentStep('PAYMENT')}
                    className="w-full bg-medical-blue text-white py-6 rounded-[2rem] font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-4 hover:bg-zinc-900 transition-all shadow-xl shadow-medical-blue/20 active:scale-95"
                  >
                    Proceed to Settlement <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </section>
            )}

            {currentStep === 'PAYMENT' && (
              <section className="space-y-12">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-8">
                  <div>
                    <h2 className="text-2xl font-serif text-zinc-900 tracking-tight">Settlement Protocol</h2>
                    <p className="text-[10px] font-black text-medical-blue uppercase tracking-widest mt-1 opacity-70">Securing your pharmaceutical exchange</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 gap-6">
                  <div className="p-8 border-2 border-medical-blue bg-medical-blue/[0.02] rounded-[2.5rem] flex items-center justify-between shadow-2xl shadow-medical-blue/10">
                    <div className="flex items-center gap-8">
                      <div className="w-16 h-16 bg-white rounded-[1.5rem] flex items-center justify-center shadow-lg border border-medical-blue/10">
                         <CreditCard className="w-8 h-8 text-medical-blue" />
                      </div>
                      <div>
                        <span className="font-bold text-xl text-zinc-900 block font-serif">Cash on Delivery</span>
                        <span className="text-[9px] font-black text-medical-blue uppercase tracking-[0.2em] mt-1 block">Boutique Exchange Protocol</span>
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-medical-blue text-white flex items-center justify-center shadow-lg shadow-medical-blue/30">
                       <CheckCircle2 className="w-6 h-6" />
                    </div>
                  </div>
                  
                  <div className="p-8 border border-zinc-100 bg-white rounded-[2.5rem] flex items-center gap-8 opacity-30 cursor-not-allowed grayscale">
                    <div className="w-16 h-16 bg-zinc-50 rounded-[1.5rem] flex items-center justify-center">
                      <Truck className="w-8 h-8 text-zinc-300" />
                    </div>
                    <div>
                      <span className="font-bold text-xl text-zinc-400 block font-serif">Electronic Port</span>
                      <span className="text-[9px] font-black text-zinc-300 uppercase tracking-[0.2em] mt-1 block">Coming Soon to Boutique</span>
                    </div>
                  </div>
                </div>

                <div className="flex pt-10">
                  <button 
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="w-full bg-medical-blue text-white py-6 rounded-[2rem] font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-6 hover:bg-zinc-900 transition-all shadow-xl shadow-medical-blue/20 border-2 border-medical-blue active:scale-95"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Finalize Secure Protocol <ShieldCheck className="w-4 h-4" /></>}
                  </button>
                </div>
              </section>
            )}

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
                   <span className="text-xs font-black uppercase tracking-[0.2em] mb-1.5 text-zinc-900">Grand Total</span>
                   <span className="text-3xl font-serif text-medical-blue">₹{total.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex flex-col items-center gap-3 pt-3 opacity-40">
                <p className="text-[7px] font-black uppercase tracking-[0.4em] text-center text-zinc-400">Boutique Standards Verified</p>
                <div className="flex gap-2">
                   {[1,2,3].map(i => <div key={i} className="w-1 h-1 rounded-full bg-medical-blue"></div>)}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-zinc-50/30">
        <Loader2 className="w-12 h-12 text-zinc-200 animate-spin" />
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  );
}
