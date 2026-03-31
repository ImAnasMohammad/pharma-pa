import { 
  Users, 
  Package, 
  ShoppingCart, 
  TrendingUp,
  Activity,
  LogOut,
  Building2,
  Briefcase
} from "lucide-react";
import { UserRepository } from "@/repositories/user.repository";
import { OrderRepository } from "@/repositories/order.repository";
import { MedicineRepository } from "@/repositories/medicine.repository";
import { BranchRepository } from "@/repositories/branch.repository";
import SalesChart from "@/components/dashboard/SalesChart";

export default async function AdminDashboard() {
  const [
    staffCount, 
    orderCount, 
    medicineCount, 
    branchCount,
    salesData
  ] = await Promise.all([
    UserRepository.countStaff(),
    OrderRepository.count(),
    MedicineRepository.count(),
    BranchRepository.findAll().then(b => b.length),
    OrderRepository.getDailyOrders()
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Dashboard Overview</h1>
        <p className="text-zinc-500 text-sm mt-1">Real-time metrics for your pharmacy network.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Employees" 
          value={staffCount.toString()} 
          change="Across all roles" 
          icon={<Briefcase className="w-5 h-5" />} 
          trend="up"
        />
        <StatCard 
          title="Global Orders" 
          value={orderCount.toString()} 
          change="Lifetime transactions" 
          icon={<ShoppingCart className="w-5 h-5" />} 
          trend="up"
        />
        <StatCard 
          title="Medication SKU" 
          value={medicineCount.toString()} 
          change="In global catalogue" 
          icon={<Package className="w-5 h-5" />} 
          trend="up"
        />
        <StatCard 
          title="Pharmacy Branches" 
          value={branchCount.toString()} 
          change="Operational locations" 
          icon={<Building2 className="w-5 h-5" />} 
          trend="up"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-12">
        <div className="lg:col-span-2 glass rounded-3xl p-8 border border-zinc-100 min-h-[400px]">
           <div className="flex items-center justify-between mb-8">
              <h2 className="text-lg font-bold text-zinc-900 font-primary">Order Trends</h2>
              <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-zinc-50 px-3 py-1.5 rounded-xl border border-zinc-100">
                 <div className="w-2 h-2 rounded-full bg-medical-blue" />
                 Last 7 Days
              </div>
           </div>
           <SalesChart data={salesData} />
        </div>
        <div className="glass rounded-3xl p-8 border border-zinc-100">
           <h2 className="text-lg font-bold text-zinc-900 mb-6 font-primary">System Activity</h2>
           <div className="space-y-6">
              <ActivityItem text="Admin updated category 'Antibiotics'" time="2m ago" />
              <ActivityItem text="New order #ORD-284 from John" time="15m ago" />
              <ActivityItem text="Employee scanned barcode '890123...'" time="1h ago" />
           </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, change, icon, trend, isWarning }: any) {
  return (
    <div className="glass rounded-3xl p-6 border border-zinc-100 hover:shadow-xl hover:shadow-medical-blue/5 transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl transition-colors ${isWarning ? 'bg-red-50 text-red-600' : 'bg-medical-blue/5 text-medical-blue group-hover:bg-medical-blue group-hover:text-white'}`}>
          {icon}
        </div>
      </div>
      <div>
        <p className="text-sm font-medium text-zinc-500">{title}</p>
        <h3 className="text-2xl font-bold text-zinc-900 mt-1">{value}</h3>
        <p className={`text-xs mt-2 font-medium ${isWarning ? 'text-red-500' : 'text-zinc-400'}`}>
          {change}
        </p>
      </div>
    </div>
  );
}

function ActivityItem({ text, time }: any) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-2 h-2 rounded-full bg-medical-blue mt-2 flex-shrink-0" />
      <div>
        <p className="text-sm text-zinc-700 leading-tight">{text}</p>
        <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">{time}</span>
      </div>
    </div>
  );
}
