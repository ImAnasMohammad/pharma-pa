import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { OrderRepository } from "@/repositories/order.repository";
import { 
  Package, 
  ChevronRight, 
  ExternalLink,
  Search,
  Filter,
  Calendar
} from "lucide-react";
import Link from "next/link";

export default async function OrderHistory() {
  const session: any = await getServerSession(authOptions);
  
  if (!session) return null;

  const orders = await OrderRepository.findByBranch(1); // Mocking or adding findByUser later

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 space-y-8">
      <div>
        <nav className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2 mb-4">
          <Link href="/profile" className="hover:text-medical-blue transition-colors">Profile</Link>
          <span>/</span>
          <span className="text-medical-blue">Order History</span>
        </nav>
        <h1 className="text-4xl font-bold text-zinc-900 tracking-tight">Your Orders</h1>
        <p className="text-zinc-500 mt-1">Check the status of recent orders or browse past purchases.</p>
      </div>

      <div className="flex flex-wrap gap-4 items-center justify-between py-6 border-y border-zinc-100">
         <div className="flex items-center gap-1.5 px-4 py-2 bg-zinc-100 rounded-xl text-xs font-bold text-zinc-600">
            <span className="w-1.5 h-1.5 rounded-full bg-medical-blue animate-pulse" />
            2 Orders ship today
         </div>
         <div className="flex gap-4">
            <button className="flex items-center gap-2 px-4 py-2 border border-zinc-200 rounded-xl text-sm font-medium hover:bg-white transition-colors">
              <Filter className="w-4 h-4 text-zinc-400" /> All Statuses
            </button>
            <button className="flex items-center gap-2 px-4 py-2 border border-zinc-200 rounded-xl text-sm font-medium hover:bg-white transition-colors">
              <Calendar className="w-4 h-4 text-zinc-400" /> Last 3 Months
            </button>
         </div>
      </div>

      <div className="space-y-6">
         {orders.length > 0 ? orders.map((order: any) => (
            <div key={order.id} className="card-premium overflow-hidden !p-0 border-zinc-100 hover:border-medical-blue/30 shadow-xl shadow-medical-blue/[0.02]">
               <div className="bg-zinc-50/50 px-8 py-4 border-b border-zinc-100 flex flex-wrap justify-between items-center gap-4">
                  <div className="flex gap-12 text-xs font-bold text-zinc-500 uppercase tracking-widest">
                     <div>
                        <p>Order Placed</p>
                        <p className="text-zinc-900 mt-0.5">March 12, 2026</p>
                     </div>
                     <div>
                        <p>Total</p>
                        <p className="text-zinc-900 mt-0.5">${order.total_amount}</p>
                     </div>
                     <div>
                        <p>Ship To</p>
                        <p className="text-zinc-900 mt-0.5 hover:text-medical-blue cursor-pointer">{session.user.name}</p>
                     </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                     <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest leading-none">Order # {order.id}</span>
                     <Link href={`/profile/orders/${order.id}`} className="text-xs font-bold text-medical-blue hover:underline">View Details</Link>
                  </div>
               </div>
               
               <div className="p-8 flex items-start justify-between gap-8">
                  <div className="flex gap-6 items-start">
                     <div className="w-20 h-20 bg-zinc-50 rounded-2xl border border-zinc-100 flex items-center justify-center text-zinc-200">
                        <Package className="w-8 h-8" />
                     </div>
                     <div className="space-y-1">
                        <h4 className="font-bold text-zinc-900">Health & Wellness Shipment</h4>
                        <p className="text-sm text-zinc-500">Order contains 4 items</p>
                        <div className="flex items-center gap-2 mt-4 text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded-md border border-green-100 uppercase tracking-widest w-fit">
                           <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                           {order.status}
                        </div>
                     </div>
                  </div>
                  <div className="flex flex-col gap-3">
                     <button className="bg-zinc-900 text-white px-6 py-2.5 rounded-xl font-bold text-sm tracking-tight hover:bg-black transition-all">Track Package</button>
                     <button className="text-zinc-900 border border-zinc-200 px-6 py-2.5 rounded-xl font-bold text-sm tracking-tight hover:bg-zinc-50 transition-all">Buy It Again</button>
                  </div>
               </div>
            </div>
         )) : (
            <div className="py-20 text-center space-y-4">
               <Package className="w-12 h-12 text-zinc-200 mx-auto" />
               <p className="text-zinc-400 font-medium font-primary">No orders found.</p>
               <Link href="/medicines" className="text-medical-blue font-bold hover:underline">Start Shopping</Link>
            </div>
         )}
      </div>
    </div>
  );
}
