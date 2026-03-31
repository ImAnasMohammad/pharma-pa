import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { OrderRepository } from "@/repositories/order.repository";
import { InventoryRepository } from "@/repositories/inventory.repository";
import { 
  Package, 
  ShoppingCart, 
  AlertTriangle, 
  TrendingUp,
  Clock,
  CheckCircle2,
  Users,
  ChevronRight,
  Plus
} from "lucide-react";
import Link from "next/link";

export default async function EmployeeDashboard() {
  const session: any = await getServerSession(authOptions);
  const branchId = session?.user?.branchId || 1;
  const userId = session?.user?.id;
  const branchName = session?.user?.branchId ? `Terminal #${session.user.branchId}` : "Central Terminal";

  // Fetch real-time metrics
  const [orders, inventory] = await Promise.all([
    OrderRepository.findByBranch(branchId),
    InventoryRepository.getBranchInventory(branchId)
  ]);

  const totalSales = orders.reduce((sum, o) => sum + Number(o.total_amount), 0);
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const lowStockItems = inventory.filter(i => i.quantity < 10);
  const myOrders = orders.filter(o => Number(o.created_by) === Number(userId));
  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex justify-between items-end">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.2em] text-[10px]">
             <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
             Live Dashboard
          </div>
          <h1 className="text-4xl font-black text-zinc-900 tracking-tighter font-primary">Welcome, {session.user.name.split(' ')[0]}</h1>
          <p className="text-zinc-500 text-sm font-medium italic opacity-70">Tracking operational metrics for {branchName}</p>
        </div>
        
        <div className="flex gap-4">
           <Link 
             href="/employee/orders"
             className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-2xl font-bold text-sm hover:opacity-95 transition-all shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95"
           >
              <Plus className="w-4 h-4" />
              New Order
           </Link>
        </div>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
         <MetricCard 
           label="Total Revenue" 
           value={`₹${totalSales.toLocaleString()}`} 
           trend="+12%" 
           icon={<TrendingUp className="w-6 h-6" />}
           color="text-primary"
           bgColor="bg-primary/5"
         />
         <MetricCard 
           label="Pending Orders" 
           value={pendingOrders.toString()} 
           trend="Active" 
           icon={<Clock className="w-6 h-6" />}
           color="text-orange-500"
           bgColor="bg-orange-50"
         />
         <MetricCard 
           label="Low Stock Items" 
           value={lowStockItems.length.toString()} 
           trend="Alert" 
           icon={<AlertTriangle className="w-6 h-6" />}
           color="text-red-500"
           bgColor="bg-red-50"
         />
         <MetricCard 
           label="My Contribution" 
           value={myOrders.length.toString()} 
           trend="Total Sales" 
           icon={<CheckCircle2 className="w-6 h-6" />}
           color="text-green-500"
           bgColor="bg-green-50"
         />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Inventory Health Section */}
         <div className="column-span-2 glass rounded-[2.5rem] border border-zinc-100 p-8 bg-white/50 backdrop-blur-2xl shadow-xl shadow-zinc-200/20">
            <div className="flex justify-between items-center mb-10">
               <div>
                  <h3 className="text-xl font-black text-zinc-900 tracking-tight">Inventory Health</h3>
                  <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest mt-1">Stock levels across {inventory.length} items</p>
               </div>
               <Link href="/employee/inventory" className="text-primary font-black text-[10px] uppercase tracking-widest hover:underline flex items-center gap-1.5">
                  Manage <ChevronRight className="w-3 h-3" />
               </Link>
            </div>
            
            <div className="space-y-6">
               {lowStockItems.slice(0, 3).map((item, idx) => (
                 <div key={idx} className="group cursor-default">
                    <div className="flex justify-between mb-2 items-end">
                       <div>
                          <p className="text-sm font-black text-zinc-900 group-hover:text-primary transition-colors">{item.medicine_name}</p>
                          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">{item.sku || 'N/A'}</p>
                       </div>
                       <span className="text-xs font-black text-red-500 uppercase tracking-widest">{item.quantity} Left</span>
                    </div>
                    <div className="w-full h-2.5 bg-zinc-100 rounded-full overflow-hidden border border-zinc-50 shadow-inner">
                       <div 
                         className="h-full bg-gradient-to-r from-red-500 to-orange-500 transition-all duration-1000" 
                         style={{ width: `${Math.min(100, (item.quantity / 50) * 100)}%` }} 
                       />
                    </div>
                 </div>
               ))}
               {lowStockItems.length === 0 && (
                 <div className="py-12 text-center">
                    <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-100">
                       <CheckCircle2 className="w-8 h-8 text-green-500" />
                    </div>
                    <p className="text-sm font-bold text-zinc-500 italic">Inventory levels are healthy in this terminal.</p>
                 </div>
               )}
            </div>
         </div>

         {/* Recent Orders Overview */}
         <div className="glass rounded-[2.5rem] border border-zinc-100 p-8 bg-white shadow-xl shadow-zinc-200/30 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-50 group-hover:opacity-70 transition-all duration-700" />
            <div className="relative z-10 flex flex-col h-full">
               <h3 className="text-xl font-black text-zinc-900 tracking-tight mb-8">Recent Orders</h3>
               <div className="flex-1 space-y-5">
                  {recentOrders.length > 0 ? recentOrders.map((order, idx) => (
                    <div key={idx} className="flex items-center gap-4 border-b border-zinc-50 pb-4 last:border-0 hover:translate-x-1 transition-transform cursor-pointer">
                       <div className="w-10 h-10 rounded-[1.25rem] bg-zinc-50 flex items-center justify-center border border-zinc-100 shadow-sm">
                          <ShoppingCart className="w-5 h-5 text-zinc-400 group-hover:text-primary transition-colors" />
                       </div>
                       <div className="flex-1 min-w-0">
                          <p className="text-sm font-black text-zinc-900 truncate">Order #ORD-{order.id}</p>
                          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">{order.order_type}</p>
                       </div>
                       <p className="text-sm font-black text-primary">₹{order.total_amount}</p>
                    </div>
                  )) : (
                    <div className="h-full flex flex-col items-center justify-center text-zinc-300">
                       <ShoppingCart className="w-12 h-12 mb-4" />
                       <p className="text-[10px] uppercase font-black tracking-widest">No Recent Sales</p>
                    </div>
                  )}
               </div>
               <Link 
                 href="/employee/orders"
                 className="mt-8 bg-primary/5 hover:bg-primary/10 border border-primary/10 rounded-2xl py-3 text-center text-primary text-[10px] font-black uppercase tracking-[0.2em] transition-all"
               >
                  Manage All Orders
               </Link>
            </div>
         </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, trend, icon, color, bgColor }: any) {
  return (
    <div className={`p-6 lg:p-8 rounded-[2.5rem] border border-zinc-100 bg-white shadow-sm hover:shadow-xl hover:translate-y-[-4px] transition-all duration-500 group relative overflow-hidden h-full`}>
       <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full ${bgColor} opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-2xl font-black`} />
       <div className="relative z-10 flex flex-col h-full">
          <div className={`w-10 h-10 lg:w-12 lg:h-12 rounded-2xl ${bgColor} ${color} flex items-center justify-center mb-6 lg:mb-8 border border-zinc-50 transition-all font-black group-hover:scale-110`}>
             {icon}
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-2">{label}</p>
          <div className="flex items-end justify-between gap-4 mt-auto">
             <h3 className="text-xl lg:text-2xl font-black text-zinc-900 tracking-tight whitespace-nowrap">{value}</h3>
             <span className={`text-[9px] font-black px-2 py-1 rounded-lg ${bgColor} ${color} uppercase tracking-widest whitespace-nowrap shadow-sm border border-zinc-100/50`}>
                {trend}
             </span>
          </div>
       </div>
    </div>
  );
}
