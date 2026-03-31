"use client";

import { useState } from "react";
import { 
  ChevronLeft, 
  Printer, 
  Clock, 
  MapPin, 
  User, 
  Phone, 
  Mail, 
  ShoppingCart,
  CheckCircle2,
  AlertCircle,
  Loader2
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";

interface OrderDetailsViewProps {
  order: any;
  items: any[];
}

export default function OrderDetailsView({ order, items = [] }: OrderDetailsViewProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(order?.status || 'pending');
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  if (!order) return <div className="p-8 text-center text-zinc-500">No order data found.</div>;

  const handleUpdateStatus = async (newStatus: string) => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (res.ok) {
        setStatus(newStatus);
        setMessage({ type: 'success', text: "Order status updated successfully." });
        router.refresh();
      } else {
        throw new Error("Failed to update status");
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-700">
      {/* 1. Branch Details (Name, Logo) & Address - PRINT ONLY */}
      <div className="hidden print:block border-b-2 border-zinc-900 pb-8 mb-8">
         <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-zinc-900 text-white rounded-xl flex items-center justify-center font-black text-xl shadow-sm">P</div>
               <div>
                  <h1 className="text-lg font-black tracking-tight text-zinc-900 uppercase leading-none">PharmaPro Management</h1>
                  <p className="text-[9px] font-black text-primary mt-1 uppercase tracking-[0.2em]">{order.branch_name || 'Main Pharmacy'}</p>
               </div>
            </div>
            <div className="text-right">
               <h2 className="text-xl font-black text-zinc-900 tracking-tighter">INVOICE</h2>
               <p className="text-[9px] font-black text-zinc-400 mt-0.5 uppercase tracking-widest leading-none">Order ID: #{order.id}</p>
            </div>
         </div>
         
         {/* 2. Address of the branch */}
         <div className="mt-10 max-w-sm">
            <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">Location</h3>
            <p className="text-sm font-black text-zinc-900 leading-relaxed">
               {order.branch_address || '123 Pharmacy Way, City Center\nNew York, NY 10001'}
            </p>
            <p className="text-xs font-bold text-zinc-500 mt-2">{order.branch_phone || '+1 (555) 000-0000'}</p>
         </div>

         <div className="w-full h-px bg-zinc-200 mt-10" />

         {/* 4. Order details and customer details */}
         <div className="grid grid-cols-2 gap-20 mt-10">
            <div>
               <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-3">Customer Entity</h3>
               <p className="text-base font-black text-zinc-900">{order.customer_name || 'Guest Customer'}</p>
               <div className="mt-2 space-y-1">
                  <p className="text-xs font-bold text-zinc-500">{order.customer_email || 'walkin@customer.com'}</p>
                  <p className="text-xs font-bold text-zinc-500">{order.customer_phone || 'N/A'}</p>
               </div>
            </div>
            <div className="text-right">
               <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-3">Transaction Context</h3>
               <div className="space-y-2">
                  <div className="flex justify-end gap-4 text-xs">
                     <span className="font-bold text-zinc-400">ORDER DATE:</span>
                     <span className="font-black text-zinc-900">{format(new Date(order.created_at), 'dd/MM/yyyy HH:mm')}</span>
                  </div>
                  <div className="flex justify-end gap-4 text-xs">
                     <span className="font-bold text-zinc-400">ORDER TYPE:</span>
                     <span className="font-black text-zinc-900 uppercase">{order.order_type} Sale</span>
                  </div>
                  <div className="flex justify-end gap-4 text-xs">
                     <span className="font-bold text-zinc-400">STATUS:</span>
                     <span className="font-black text-zinc-900 uppercase">{order.status}</span>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print-hidden">
        <div>
          <Link 
            href="/employee/orders" 
            className="flex items-center gap-2 text-zinc-400 hover:text-primary mb-2 transition-colors text-xs font-bold uppercase tracking-widest"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Orders
          </Link>
          <h1 className="text-3xl font-black text-zinc-900 tracking-tight">Order #ORD-{order.id}</h1>
          <p className="text-zinc-500 text-sm font-medium">Placed on {format(new Date(order.created_at), 'dd/MM/yyyy HH:mm')}</p>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 bg-zinc-900 text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-zinc-800 transition-all shadow-xl shadow-zinc-900/10 active:scale-95"
          >
            <Printer className="w-4 h-4" />
            Print Invoice
          </button>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-2xl border flex items-center gap-3 animate-in slide-in-from-top-2 duration-300 print-hidden ${
          message.type === 'success' ? 'bg-green-50 border-green-100 text-green-700' : 'bg-red-50 border-red-100 text-red-700'
        }`}>
          {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <p className="text-sm font-bold">{message.text}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print:block">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-8 print:w-full">
          {/* Order Items */}
          <div className="glass rounded-[2.5rem] border border-zinc-100 bg-white p-8 shadow-sm print:shadow-none print:border-none print:p-0 print:bg-transparent">
            <h2 className="text-lg font-black text-zinc-900 mb-6 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-primary" />
              Order Items
            </h2>
            
            <div className="space-y-4">
              <table className="w-full">
                <thead>
                  <tr className="text-left border-b border-zinc-50 pb-4">
                    <th className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pb-4">Medicine</th>
                    <th className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pb-4 text-center">Price</th>
                    <th className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pb-4 text-center">Qty</th>
                    <th className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pb-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {items.map((item) => (
                    <tr key={item.id} className="group hover:bg-zinc-50/50 transition-colors">
                      <td className="py-4">
                        <p className="text-sm font-black text-zinc-900">{item.medicine_name}</p>
                        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">SKU: {item.sku || 'N/A'}</p>
                      </td>
                      <td className="py-4 text-center text-sm font-bold text-zinc-600">₹{item.price}</td>
                      <td className="py-4 text-center text-sm font-black text-zinc-900">x{item.quantity}</td>
                      <td className="py-4 text-right text-sm font-black text-primary print:text-zinc-900">₹{item.price * item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="pt-6 border-t border-zinc-100 space-y-2">
                <div className="flex justify-between text-zinc-500 font-bold text-xs">
                  <span>Subtotal</span>
                  <span>₹{Number(order.total_amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-zinc-900 font-black text-xl pt-2">
                  <span className="tracking-tight">Grand Total</span>
                  <span className="text-primary font-primary print:text-zinc-900">₹{Number(order.total_amount).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
             {/* Items table is already handled in the main render, but we can add a footer */}
             <div className="pt-24 border-t border-dashed border-zinc-100 text-center hidden print:block">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em]">Thank you for choosing PharmaPro</p>
                <p className="text-[9px] text-zinc-300 font-medium mt-1 italic">This is a computer generated invoice and does not require a physical signature.</p>
             </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8 print-hidden">
          {/* Order Status */}
          <div className="glass rounded-[2.5rem] border border-zinc-100 bg-white p-8 shadow-sm print-hidden">
            <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest mb-6">Execution Status</h3>
            <div className="space-y-4">
               {['pending', 'processing', 'completed', 'shipped'].map((s) => (
                 <button 
                   key={s}
                   onClick={() => handleUpdateStatus(s)}
                   disabled={loading}
                   className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between group ${
                     status === s 
                     ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20 scale-[1.02]' 
                     : 'bg-zinc-50 border-zinc-100 text-zinc-400 hover:border-primary/30'
                   }`}
                 >
                    <span className="text-xs font-black uppercase tracking-widest">{s}</span>
                    {status === s ? <CheckCircle2 className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4 opacity-0 group-hover:opacity-100 rotate-180 transition-all" />}
                 </button>
               ))}
            </div>
            {loading && (
              <div className="mt-4 flex items-center justify-center gap-2 text-zinc-400 animate-pulse">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Updating...</span>
              </div>
            )}
          </div>

          {/* Customer Details */}
          <div className="glass rounded-[2.5rem] border border-zinc-100 bg-white p-8 shadow-sm print:hidden">
            <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest mb-6">Customer Details</h3>
            <div className="space-y-6">
               <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/5 text-primary flex items-center justify-center border border-primary/10">
                     <User className="w-5 h-5" />
                  </div>
                  <div>
                     <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Name</p>
                     <p className="text-sm font-black text-zinc-900">{order.customer_name || 'Guest Customer'}</p>
                  </div>
               </div>
               
               <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center border border-orange-100">
                     <Phone className="w-5 h-5" />
                  </div>
                  <div>
                     <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Phone</p>
                     <p className="text-sm font-black text-zinc-900">{order.customer_phone || 'N/A'}</p>
                  </div>
               </div>

               <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-medical-blue/5 text-medical-blue flex items-center justify-center border border-medical-blue/10">
                     <Mail className="w-5 h-5" />
                  </div>
                  <div>
                     <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Email</p>
                     <p className="text-sm font-black text-zinc-900 truncate max-w-[120px]">{order.customer_email || 'walkin@customer.com'}</p>
                  </div>
               </div>
               
               <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-zinc-50 text-zinc-400 flex items-center justify-center border border-zinc-100">
                     <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                     <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Branch</p>
                     <p className="text-sm font-black text-zinc-900">{order.branch_name || 'Main Terminal'}</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
