"use client";

import { useState, useEffect, useMemo } from "react";
import { X, Search, ShoppingCart, Trash2, Plus, Minus, AlertCircle, Loader2, CheckCircle2, User, UserPlus, Printer } from "lucide-react";
import SearchableSelect from "@/components/ui/SearchableSelect";

interface CreateOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  branchId: number;
  inventory: any[];
}

export default function CreateOrderModal({ isOpen, onClose, onSuccess, branchId, inventory }: CreateOrderModalProps) {
  const [loading, setLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [orderResult, setOrderResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState<any[]>([]);
  
  // Customer management states
  const [customers, setCustomers] = useState<any[]>([]);
  const [customerPhone, setCustomerPhone] = useState("");
  const [foundCustomer, setFoundCustomer] = useState<any | null>(null);
  const [newCustomerName, setNewCustomerName] = useState("");

  // Reset cart when modal closes
  useEffect(() => {
    if (isOpen) {
      fetchCustomers();
      setOrderResult(null); // Reset order result when modal opens
    } else {
      setCart([]);
      setSearchTerm("");
      setError(null);
      setCustomerPhone("");
      setFoundCustomer(null);
      setNewCustomerName("");
      setOrderResult(null); // Ensure order result is cleared when modal closes
    }
  }, [isOpen]);

  const fetchCustomers = async () => {
    try {
      const res = await fetch("/api/customers");
      const data = await res.json();
      setCustomers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch customers:", err);
    }
  };

  // Search customer as phone is entered
  useEffect(() => {
    const normalized = customerPhone.replace(/\D/g, "");
    if (normalized.length >= 10) {
      const found = customers.find(c => (c.phone || "").replace(/\D/g, "") === normalized);
      setFoundCustomer(found || null);
    } else {
      setFoundCustomer(null);
    }
  }, [customerPhone, customers]);

  const filteredInventory = useMemo(() => {
    return inventory.filter(item => 
      (item.medicine_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.sku && item.sku.toLowerCase().includes(searchTerm.toLowerCase()))) &&
      item.quantity > 0
    );
  }, [inventory, searchTerm]);

  const addToCart = (item: any) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        if (existing.quantity >= item.quantity) return prev; // Max stock reached
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1, maxQuantity: item.quantity }]; // Store original stock as maxQuantity
    });
  };

  const updateCartQuantity = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, Math.min(item.quantity + delta, item.maxQuantity || item.item_quantity || 100)); // Use item.maxQuantity as max
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleSubmit = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    setError(null);

    try {
      let finalUserId = foundCustomer?.id;
      let customerName = foundCustomer?.name || "Guest";

      // Handle new customer creation
      if (!foundCustomer && customerPhone.replace(/\D/g, "").length >= 10) {
        if (!newCustomerName) {
          throw new Error("Customer Name is required for new registration");
        }
        const userRes = await fetch("/api/customers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: newCustomerName,
            phone: customerPhone
          })
        });
        const userData = await userRes.json();
        if (!userRes.ok) throw new Error(userData.error || "Failed to create customer");
        finalUserId = userData.id;
        customerName = newCustomerName;
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order: {
            user_id: finalUserId || null,
            branch_id: branchId,
            order_type: 'walkin',
            total_amount: totalAmount,
            status: 'completed'
          },
          items: cart.map(item => ({
            medicine_id: item.medicine_id,
            quantity: item.quantity,
            price: item.price
          }))
        })
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to place order");

      setOrderResult({
        ...result,
        items: cart,
        customerName: customerName,
        customerPhone: customerPhone,
        date: new Date().toLocaleString()
      });
      onSuccess();
      // onClose(); // Don't close immediately, show invoice
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDone = () => {
    setCart([]);
    setOrderResult(null);
    onClose();
    // router.refresh(); // Assuming router is available and needed
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-zinc-900/40 backdrop-blur-md z-[60] flex items-center justify-center p-4 animate-in fade-in duration-300 print:bg-white print:p-0">
      <div className={`bg-white rounded-[2.5rem] shadow-2xl border border-zinc-100 overflow-hidden animate-in zoom-in-95 duration-300 w-full max-w-4xl max-h-[90vh] flex flex-col print:shadow-none print:border-none print:max-h-none print:rounded-none print:w-[80mm] print:mx-auto`}>
        
        {orderResult ? (
          /* Invoice View */
          <div className="flex flex-col h-full bg-white">
             <div className="p-8 border-b border-zinc-100 flex justify-between items-center print:hidden">
                <div>
                  <h2 className="text-2xl font-black text-zinc-900 tracking-tight">Order Successful</h2>
                  <p className="text-zinc-500 text-sm font-medium">Transaction #ORD-{orderResult.orderId || orderResult.id}</p>
                </div>
                <div className="flex items-center gap-2">
                   <button 
                     onClick={onClose}
                     className="p-2 hover:bg-zinc-100 rounded-xl transition-colors text-zinc-400"
                   >
                      <X className="w-5 h-5" />
                   </button>
                </div>
             </div>

             <div className="flex-1 overflow-y-auto p-8 print:p-0 print:overflow-visible" id="printable-invoice">
                <div className="max-w-md mx-auto print:max-w-none">
                   {/* Receipt Header */}
                   <div className="text-center mb-8 border-b-2 border-dashed border-zinc-100 pb-8">
                      <div className="w-12 h-12 bg-zinc-900 text-white rounded-xl flex items-center justify-center mx-auto mb-4 font-black text-xl">P</div>
                      <h1 className="text-xl font-black uppercase tracking-widest text-zinc-900">Pharmacy Receipt</h1>
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mt-1">Terminal #{branchId || '01'}</p>
                      <p className="text-[10px] text-zinc-500 font-medium mt-4">{orderResult.date}</p>
                   </div>

                   {/* Customer Info */}
                   <div className="mb-6 space-y-1">
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Customer</p>
                      <p className="text-sm font-black text-zinc-900">{orderResult.customerName}</p>
                      <p className="text-xs text-zinc-500">{orderResult.customerPhone}</p>
                   </div>

                   {/* Items Table */}
                   <div className="border-t border-b border-zinc-100 py-4 mb-6">
                      <table className="w-full text-left">
                         <thead>
                            <tr className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
                               <th className="pb-3">Item</th>
                               <th className="pb-3 text-center">Qty</th>
                               <th className="pb-3 text-right">Price</th>
                            </tr>
                         </thead>
                         <tbody className="text-xs font-black text-zinc-800">
                            {orderResult.items.map((item: any) => (
                              <tr key={item.id}>
                                 <td className="py-2">{item.medicine_name}</td>
                                 <td className="py-2 text-center">x{item.quantity}</td>
                                 <td className="py-2 text-right">₹{item.price * item.quantity}</td>
                              </tr>
                            ))}
                         </tbody>
                      </table>
                   </div>

                   {/* Totals */}
                   <div className="space-y-2 mb-8">
                      <div className="flex justify-between text-xs font-bold text-zinc-500">
                         <span>Subtotal</span>
                         <span>₹{totalAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-lg font-black text-zinc-900 pt-2 border-t border-zinc-50">
                         <span>Total</span>
                         <span>₹{totalAmount.toLocaleString()}</span>
                      </div>
                   </div>

                   <div className="text-center pt-8 border-t-2 border-dashed border-zinc-100">
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-2">Thank You for Your Visit</p>
                      <div className="w-full h-8 bg-zinc-50 rounded flex items-center justify-center border border-zinc-100">
                         <span className="text-[8px] font-mono text-zinc-400">|| ||| || ||| ||| || || |||</span>
                      </div>
                   </div>
                </div>
             </div>

             <div className="p-8 bg-zinc-50 border-t border-zinc-100 flex gap-4 print:hidden">
                <button 
                  onClick={handlePrint}
                  className="flex-1 bg-zinc-900 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-zinc-800 transition-all shadow-xl shadow-zinc-900/20 active:scale-95"
                >
                   <Printer className="w-5 h-5" />
                   Print Receipt
                </button>
                <button 
                  onClick={handleDone}
                  className="flex-1 bg-white border border-zinc-200 text-zinc-600 font-bold py-4 rounded-2xl hover:bg-zinc-50 transition-all active:scale-95"
                >
                   Done
                </button>
             </div>
          </div>
        ) : (
          /* POS Terminal View */
          <>
            <div className="p-8 border-b border-zinc-100 flex justify-between items-center sm:items-end bg-zinc-50/50">
              <div>
                <h2 className="text-2xl font-bold text-zinc-900 tracking-tight font-primary">POS Terminal</h2>
                <p className="text-zinc-500 text-sm mt-1">Terminal #{branchId || '01'} • {new Date().toLocaleDateString()}</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-zinc-200 rounded-xl transition-colors text-zinc-400">
                <X className="w-6 h-6" />
              </button>
            </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Inventory Selection */}
          <div className="flex-1 border-r border-zinc-100 flex flex-col overflow-hidden">
             <div className="p-6 border-b border-zinc-100">
                <div className="relative">
                   <Search className="absolute left-4 top-3 w-4 h-4 text-zinc-400" />
                   <input 
                     type="text" 
                     placeholder="Search branch inventory..." 
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                     className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-2.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none"
                   />
                </div>
             </div>
             
             <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {filteredInventory.map((item) => (
                     <button 
                       key={item.id}
                       onClick={() => addToCart(item)}
                       disabled={item.quantity === 0}
                       className="p-4 rounded-3xl border border-zinc-100 bg-white hover:border-primary/30 hover:shadow-md transition-all text-left flex flex-col justify-between group disabled:opacity-50"
                     >
                        <div>
                           <p className="font-bold text-zinc-900 leading-tight mb-1">{item.medicine_name}</p>
                           <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">SKU: {item.sku || 'N/A'}</span>
                              <span className="text-[10px] text-zinc-300">•</span>
                              <span className={`text-[10px] font-bold ${item.quantity < 10 ? 'text-orange-500' : 'text-green-500'}`}>
                                {item.quantity} in stock
                              </span>
                           </div>
                        </div>
                        <div className="mt-4 flex justify-between items-center">
                           <span className="text-base font-black text-zinc-900">₹{item.price}</span>
                           <div className="bg-primary/5 text-primary p-1.5 rounded-xl group-hover:bg-primary group-hover:text-white transition-all">
                              <Plus className="w-4 h-4" />
                           </div>
                        </div>
                     </button>
                   ))}
                </div>
             </div>
          </div>

          {/* Cart Section */}
          <div className="w-80 bg-zinc-50/50 flex flex-col border-l border-zinc-100 overflow-hidden">
             {/* Customer Identification */}
             <div className="p-6 border-b border-zinc-100 bg-white space-y-4">
                <div className="flex items-center gap-2">
                   <User className="w-4 h-4 text-primary" />
                   <h3 className="text-xs font-black text-zinc-900 uppercase tracking-widest">Identify Customer</h3>
                </div>

                <div className="space-y-3">
                   <div className="space-y-1">
                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Phone Number</label>
                      <input 
                        type="text"
                        placeholder="e.g. 9876543210"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl py-2 px-3 text-xs focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold"
                      />
                   </div>

                   {foundCustomer ? (
                     <div className="p-4 bg-green-50 border border-green-100 rounded-2xl animate-in fade-in zoom-in-95 duration-300">
                        <p className="text-[10px] font-bold text-green-600 uppercase tracking-widest mb-1">Returning Customer</p>
                        <p className="text-sm font-black text-zinc-900">{foundCustomer.name}</p>
                     </div>
                   ) : customerPhone.replace(/\D/g, "").length >= 10 && (
                     <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl animate-in fade-in slide-in-from-top-2 duration-300 space-y-3">
                        <div>
                           <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">New Registration</p>
                           <p className="text-[11px] text-zinc-500 font-medium">Number not found. Please enter full name.</p>
                        </div>
                        <input 
                          type="text"
                          placeholder="Customer Full Name"
                          value={newCustomerName}
                          onChange={(e) => setNewCustomerName(e.target.value)}
                          className="w-full bg-white border border-blue-200 rounded-xl py-2 px-3 text-xs focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold"
                        />
                     </div>
                   )}
                </div>
             </div>

             <div className="p-6 border-b border-zinc-100 flex items-center gap-3">
                <ShoppingCart className="w-5 h-5 text-zinc-400" />
                <h3 className="font-bold text-zinc-900">Current Cart ({cart.length})</h3>
             </div>

             <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {cart.map((item) => (
                  <div key={item.id} className="bg-white p-4 rounded-2xl border border-zinc-100 shadow-sm transition-all animate-in zoom-in-95 duration-200">
                     <div className="flex justify-between items-start mb-2">
                        <p className="text-xs font-bold text-zinc-900 leading-snug truncate max-w-[120px]">{item.medicine_name}</p>
                        <button onClick={() => removeFromCart(item.id)} className="text-zinc-300 hover:text-red-500">
                           <Trash2 className="w-4 h-4" />
                        </button>
                     </div>
                     <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 bg-zinc-50 rounded-lg p-1 border border-zinc-100">
                           <button onClick={() => updateCartQuantity(item.id, -1)} className="p-1 hover:bg-white rounded transition-colors"><Minus className="w-3 h-3" /></button>
                           <span className="text-xs font-black min-w-[20px] text-center">{item.quantity}</span>
                           <button onClick={() => updateCartQuantity(item.id, 1)} className="p-1 hover:bg-white rounded transition-colors"><Plus className="w-3 h-3" /></button>
                        </div>
                        <span className="text-sm font-black text-zinc-900">₹{item.price * item.quantity}</span>
                     </div>
                  </div>
                ))}
                
                {cart.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-300 gap-2 opacity-50">
                     <ShoppingCart className="w-12 h-12" />
                     <p className="text-xs font-bold uppercase tracking-widest">Cart Empty</p>
                  </div>
                )}
             </div>

             <div className="p-6 border-t border-zinc-100 bg-white">
                {error && (
                  <div className="mb-4 text-[10px] font-bold text-red-500 flex items-center gap-1">
                     <AlertCircle className="w-3 h-3" />
                     {error}
                  </div>
                )}
                <div className="flex justify-between items-center mb-4">
                   <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Grand Total</span>
                   <span className="text-xl font-black text-zinc-900 tracking-tight">₹{totalAmount.toLocaleString()}</span>
                </div>
                <button 
                  onClick={handleSubmit}
                  disabled={cart.length === 0 || loading}
                  className="w-full bg-primary text-white py-3 rounded-2xl font-bold text-sm shadow-xl shadow-primary/20 hover:opacity-95 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Complete Order
                </button>
             </div>
              </div>
           </div>
        </>
      )}
      </div>
    </div>
  );
}
