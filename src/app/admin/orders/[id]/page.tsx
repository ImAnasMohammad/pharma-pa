"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { 
  ArrowLeft, 
  Package, 
  Truck, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  Receipt,
  ExternalLink
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import AssignDeliveryModal from "@/components/admin/orders/AssignDeliveryModal";

export default function OrderDetailsPage() {
  const { id } = useParams();
  const { data: session } = useSession();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/orders/${id}`);
      const data = await res.json();
      setOrder(data);
    } catch (error) {
      console.error("Failed to fetch order:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchOrder();
      }
    } catch (error) {
       alert("Failed to update status");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-10 h-10 animate-spin text-primary/40 mb-4" />
        <p className="text-zinc-400 font-medium italic">Retrieving order details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-zinc-900">Order Not Found</h2>
        <Link href="/admin/orders" className="text-primary font-bold hover:underline mt-4 inline-block">Back to Orders</Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <Link 
            href="/admin/orders" 
            className="flex items-center gap-2 text-zinc-400 hover:text-primary transition-colors text-sm font-bold mb-4 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Orders
          </Link>
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-black text-zinc-900 tracking-tight">Order #{order.id}</h1>
            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${
              order.status === 'completed' ? 'bg-green-50 text-green-600 border border-green-100' :
              order.status === 'pending' ? 'bg-orange-50 text-orange-600 border border-orange-100' :
              order.status === 'processing' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
              order.status === 'shipped' ? 'bg-purple-50 text-purple-600 border border-purple-100' :
              order.status === 'cancelled' ? 'bg-red-50 text-red-600 border border-red-100' :
              'bg-zinc-100 text-zinc-500 border border-zinc-200'
            }`}>
              {order.status}
            </span>
          </div>
          <div className="flex items-center gap-3 text-zinc-500 text-xs font-medium mt-2">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              {new Date(order.created_at).toLocaleDateString()}
            </div>
            <div className="w-1 h-1 bg-zinc-300 rounded-full" />
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          {order.status !== 'cancelled' && order.status !== 'completed' && (
            <button 
              onClick={() => handleUpdateStatus('cancelled')}
              className="px-6 py-3 rounded-2xl border border-red-100 text-red-600 font-bold hover:bg-red-50 transition-all text-sm"
            >
              Cancel Order
            </button>
          )}
          <button 
            onClick={() => setIsAssignModalOpen(true)}
            className="flex items-center gap-2 bg-primary text-white px-8 py-3 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20 text-sm"
          >
            <Truck className="w-4 h-4" />
            Assign to Delivery
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content: Items */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-zinc-100 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-zinc-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <Package className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-zinc-900">Order Items</h2>
              </div>
              <span className="text-zinc-400 text-xs font-bold uppercase tracking-widest">{order.items?.length || 0} Products</span>
            </div>
            <div className="divide-y divide-zinc-50">
              {order.items?.map((item: any) => (
                <div key={item.id} className="p-8 flex items-center gap-6 group">
                  <div className="w-20 h-20 bg-zinc-50 rounded-2xl overflow-hidden border border-zinc-100 flex-shrink-0 group-hover:scale-105 transition-transform duration-500">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.medicine_name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-300">
                        <Package className="w-8 h-8" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-lg font-bold text-zinc-900 truncate mb-1">{item.medicine_name}</h4>
                    <p className="text-zinc-500 text-sm">Unit Price: ${Number(item.price).toFixed(2)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-zinc-400 text-[10px] font-black uppercase tracking-widest mb-1">Quantity</p>
                    <p className="text-xl font-black text-zinc-900">x{item.quantity}</p>
                  </div>
                  <div className="text-right ml-8">
                    <p className="text-zinc-400 text-[10px] font-black uppercase tracking-widest mb-1">Total</p>
                    <p className="text-xl font-black text-primary">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-8 bg-zinc-50 border-t border-zinc-100 flex justify-between items-center">
              <div>
                <p className="text-zinc-500 text-sm font-medium">Payment Method</p>
                <div className="flex items-center gap-2 mt-1">
                  <Receipt className="w-4 h-4 text-zinc-400" />
                  <span className="font-bold text-zinc-900">Cash on Delivery</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-zinc-500 text-sm font-medium mb-1">Total Amount</p>
                <p className="text-4xl font-black text-zinc-900 tracking-tighter">${Number(order.total_amount).toFixed(2)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar: Customer & Branch */}
        <div className="space-y-8">
          {/* Customer Card */}
          <div className="bg-white rounded-[2.5rem] border border-zinc-100 shadow-sm p-8 space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400">
                <User className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-zinc-900">Customer</h2>
            </div>
            <div className="space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 flex-shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Name</p>
                  <p className="text-sm font-bold text-zinc-900">{order.customer_name || 'Anonymous'}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 flex-shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Email</p>
                  <p className="text-sm font-bold text-zinc-900">{order.customer_email || 'N/A'}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 flex-shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Contact</p>
                  <p className="text-sm font-bold text-zinc-900">{order.customer_phone || 'N/A'}</p>
                </div>
              </div>
              <div className="flex items-start gap-4 pt-4 border-t border-zinc-50">
                <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary flex-shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">Shipping Address</p>
                  <p className="text-sm font-medium text-zinc-900 leading-relaxed">
                    123 Pharma Lane, Suite 4B<br />
                    Medical District, Health City<br />
                    PharmaState, 56789
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Branch & Fulfillment */}
          <div className="bg-zinc-900 rounded-[2.5rem] p-8 text-white space-y-6 relative overflow-hidden shadow-xl shadow-zinc-900/20">
            <div className="flex items-center gap-3 relative z-10">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                <Truck className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold">Fulfillment</h2>
            </div>
            <div className="space-y-4 relative z-10">
              <div>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Fulfillment Branch</p>
                <p className="text-lg font-bold">{order.branch_name || 'Not Assigned'}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Order Type</p>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${order.order_type === 'online' ? 'bg-primary' : 'bg-green-500'}`} />
                  <p className="text-sm font-bold uppercase">{order.order_type}</p>
                </div>
              </div>
            </div>
            <button className="w-full bg-white/10 hover:bg-white/20 text-white py-4 rounded-3xl text-sm font-bold transition-all border border-white/10 flex items-center justify-center gap-2 group relative z-10">
              <ExternalLink className="w-4 h-4 group-hover:rotate-45 transition-transform" />
              View Shipment Details
            </button>
            <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-primary/20 rounded-full blur-3xl" />
          </div>
        </div>
      </div>
      <AssignDeliveryModal 
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        orderId={Number(id)}
        onSuccess={fetchOrder}
      />
    </div>
  );
}
