import { 
  TrendingUp, 
  Users as UsersIcon, 
  ShoppingCart as OrderIcon, 
  DollarSign,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

export default function AdminDashboardPage() {
  const stats = [
    { label: 'Total Sales', value: '$124,592', change: '+12.5%', icon: DollarSign, color: 'text-green-500' },
    { label: 'Active Orders', value: '45', change: '+5.2%', icon: OrderIcon, color: 'text-blue-500' },
    { label: 'Total Clients', value: '1,240', change: '+18.2%', icon: UsersIcon, color: 'text-purple-500' },
    { label: 'Avg Order Value', value: '$82.40', change: '-2.4%', icon: TrendingUp, color: 'text-orange-500' },
  ];

  return (
    <div className="p-8 space-y-10">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-zinc-500 mt-1">Real-time insights across all pharmacy branches</p>
        </div>
        <div className="flex gap-4">
           <button className="px-4 py-2 bg-white border border-zinc-200 rounded-lg text-sm font-medium">Download Report</button>
           <button className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium">Create Branch</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-4">
               <div className={`p-2 rounded-xl bg-zinc-50 ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
               </div>
               <span className={`text-xs font-bold flex items-center gap-1 ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-500'}`}>
                  {stat.change} {stat.change.startsWith('+') ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
               </span>
            </div>
            <p className="text-sm font-medium text-zinc-500">{stat.label}</p>
            <h3 className="text-2xl font-bold text-zinc-900 mt-1">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm h-[400px]">
            <h2 className="text-lg font-bold text-zinc-900 mb-6 tracking-tight">Sales Analytics</h2>
            <div className="w-full h-full flex flex-col items-center justify-center text-zinc-300 gap-4">
               <div className="flex items-end gap-4 h-48 w-full max-w-md">
                   {[40, 70, 45, 90, 65, 80, 55].map((h, i) => (
                      <div key={i} className="flex-1 bg-medical-blue/10 rounded-t-lg relative group transition-all hover:bg-medical-blue">
                         <div style={{ height: `${h}%` }} className="bg-medical-blue rounded-t-lg w-full transition-all"></div>
                      </div>
                   ))}
               </div>
               <p className="text-xs font-bold uppercase tracking-widest">Revenue (Last 7 Days)</p>
            </div>
         </div>
         <div className="bg-primary p-8 rounded-3xl border border-primary shadow-sm text-white">
            <h2 className="text-lg font-bold mb-6 tracking-tight">Branch Performance</h2>
            <div className="space-y-6">
               {[
                 { name: 'Downtown Branch', sales: 450, growth: 12 },
                 { name: 'City Center', sales: 320, growth: 8 },
                 { name: 'East Side Pharma', sales: 280, growth: -3 },
               ].map((branch) => (
                 <div key={branch.name} className="flex justify-between items-center group cursor-pointer">
                    <div className="space-y-1">
                       <h4 className="text-sm font-bold group-hover:text-medical-blue transition-colors">{branch.name}</h4>
                       <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">{branch.sales} Orders</p>
                    </div>
                    <span className={`text-xs font-bold ${branch.growth > 0 ? 'text-green-500' : 'text-red-500'}`}>
                       {branch.growth > 0 ? '+' : ''}{branch.growth}%
                    </span>
                 </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
}
