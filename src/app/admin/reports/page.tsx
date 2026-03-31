"use client";

import { useState, useEffect } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  Package, 
  Users, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownRight,
  AlertTriangle,
  Calendar,
  Download,
  Filter,
  Loader2,
  ShoppingCart,
  Medal,
  Activity
} from "lucide-react";

interface ReportData {
  sales: {
    current_month_revenue: number;
    current_month_orders: number;
    prev_month_revenue: number;
  };
  inventory: {
    total_medicines: number;
    low_stock_count: number;
    expiring_soon_count: number;
  };
  customers: {
    total_customers: number;
    new_customers_30d: number;
  };
  trends: Array<{
    date: string;
    revenue: number;
    count: number;
  }>;
  topProducts: Array<{
    name: string;
    total_sold: number;
    revenue: number;
  }>;
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/reports");
        if (res.ok) {
          const result = await res.json();
          setData(result);
        } else {
          const result = await res.json();
          setError(result.error || "Failed to load report data");
        }
      } catch (error) {
        console.error("Failed to fetch reports:", error);
        setError("Network error or server unavailable.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 animate-spin text-primary/20 mb-4" />
        <p className="text-zinc-400 font-primary italic">Assembling business intelligence...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 bg-white rounded-[3rem] border border-zinc-100 shadow-sm mx-auto max-w-lg mt-10">
        <div className="p-4 bg-red-50 text-red-500 rounded-full mb-6">
           <AlertTriangle className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-zinc-900 tracking-tight mb-2">Analysis Failed</h2>
        <p className="text-zinc-500 text-sm mb-8 leading-relaxed">
           {error === "Unauthorized" 
             ? "You don't have permission to view business reports. Only Admins can access this intelligence."
             : "We encountered an issue while generating your reports. This could be due to missing data or a temporary server error."
           }
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="bg-primary text-white px-8 py-3 rounded-2xl text-sm font-bold shadow-lg hover:opacity-95 transition-all active:scale-95 font-primary"
        >
          Try Refreshing
        </button>
      </div>
    );
  }

  if (!data) return null;

  const currentRevenue = data.sales?.current_month_revenue || 0;
  const prevRevenue = data.sales?.prev_month_revenue || 0;
  
  const revenueGrowth = prevRevenue > 0 
    ? ((currentRevenue - prevRevenue) / prevRevenue) * 100 
    : (currentRevenue > 0 ? 100 : 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight font-primary">Business Intelligence</h1>
          <p className="text-zinc-500 text-sm mt-1">Comprehensive overview of sales performance, inventory health, and customer growth.</p>
        </div>
        
        <div className="flex gap-3">
          <button className="flex items-center gap-2 bg-white border border-zinc-200 text-zinc-600 px-5 py-2.5 rounded-2xl text-sm font-bold hover:bg-zinc-50 transition-all shadow-sm font-primary active:scale-95">
            <Calendar className="w-4 h-4" />
            Last 30 Days
          </button>
          <button className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-2xl text-sm font-bold hover:opacity-90 transition-all shadow-lg font-primary active:scale-95">
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-[2rem] border border-zinc-100 shadow-sm group hover:shadow-xl hover:shadow-zinc-200/50 transition-all">
          <div className="flex justify-between items-start mb-4">
             <div className="p-3 bg-primary/10 text-primary rounded-2xl group-hover:bg-primary group-hover:text-white transition-all">
                <DollarSign className="w-6 h-6" />
             </div>
             <div className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full ${revenueGrowth >= 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                {revenueGrowth >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {Math.abs(revenueGrowth).toFixed(1)}%
             </div>
          </div>
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Monthly Revenue</p>
          <h3 className="text-2xl font-black text-zinc-900 font-primary">₹ {data.sales.current_month_revenue.toLocaleString()}</h3>
          <p className="text-[10px] text-zinc-500 mt-2 font-medium">From {data.sales.current_month_orders} completed orders</p>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-zinc-100 shadow-sm group hover:shadow-xl hover:shadow-zinc-200/50 transition-all">
          <div className="flex justify-between items-start mb-4">
             <div className="p-3 bg-medical-blue/10 text-medical-blue rounded-2xl group-hover:bg-medical-blue group-hover:text-white transition-all">
                <Users className="w-6 h-6" />
             </div>
             <div className="text-[10px] font-bold px-2 py-1 bg-zinc-50 text-zinc-500 rounded-full">
                Active Users
             </div>
          </div>
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Total Customers</p>
          <h3 className="text-2xl font-black text-zinc-900 font-primary">{data.customers.total_customers}</h3>
          <p className="text-[10px] text-zinc-500 mt-2 font-medium">+{data.customers.new_customers_30d} new in last 30 days</p>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-zinc-100 shadow-sm group hover:shadow-xl hover:shadow-zinc-200/50 transition-all">
          <div className="flex justify-between items-start mb-4">
             <div className="p-3 bg-zinc-900/5 text-zinc-900 rounded-2xl group-hover:bg-zinc-900 group-hover:text-white transition-all">
                <Package className="w-6 h-6" />
             </div>
             <div className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full ${data.inventory.low_stock_count > 0 ? 'bg-orange-50 text-orange-600' : 'bg-green-50 text-green-600'}`}>
                {data.inventory.low_stock_count > 0 ? <AlertTriangle className="w-3 h-3 text-orange-400" /> : <ArrowUpRight className="w-3 h-3" />}
                {data.inventory.low_stock_count > 0 ? `${data.inventory.low_stock_count} Critical` : 'Healthy'}
             </div>
          </div>
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Inventory Items</p>
          <h3 className="text-2xl font-black text-zinc-900 font-primary">{data.inventory.total_medicines}</h3>
          <p className="text-[10px] text-zinc-500 mt-2 font-medium">{data.inventory.expiring_soon_count} items expiring soon</p>
        </div>

        <div className="bg-primary p-6 rounded-[2rem] shadow-lg shadow-primary/20 border border-primary overflow-hidden relative group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
          <div className="flex justify-between items-start mb-4 relative z-10">
             <div className="p-3 bg-white/20 text-white rounded-2xl">
                <Activity className="w-6 h-6" />
             </div>
             <ArrowUpRight className="w-5 h-5 text-white/40" />
          </div>
          <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest mb-1 relative z-10">System Status</p>
          <h3 className="text-2xl font-black text-white font-primary relative z-10">All Systems Operational</h3>
          <p className="text-[10px] text-white/50 mt-2 font-bold uppercase tracking-widest relative z-10">Updated Just Now</p>
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Sales Trend Chart (Simplified SVG) */}
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-zinc-100 p-8 shadow-sm">
          <div className="flex justify-between items-center mb-8">
             <div>
                <h3 className="text-xl font-bold text-zinc-900 tracking-tight font-primary">Sales Trend</h3>
                <p className="text-xs text-zinc-500 font-medium">Revenue history for the past 7 days</p>
             </div>
             <Filter className="w-5 h-5 text-zinc-300 cursor-pointer hover:text-zinc-600 transition-colors" />
          </div>

          <div className="h-64 flex items-end justify-between gap-4 px-4 relative">
             <div className="absolute inset-x-0 top-0 h-px bg-zinc-50" />
             <div className="absolute inset-x-0 top-1/2 h-px bg-zinc-50" />
             <div className="absolute inset-x-0 bottom-0 h-px bg-zinc-100" />

             {(data.trends || []).map((day, i) => {
                const maxRevenue = Math.max(...(data.trends || []).map(t => t.revenue), 1);
                const height = (day.revenue / maxRevenue) * 100;
                return (
                  <div key={day.date} className="flex-1 flex flex-col items-center gap-3 group relative h-full justify-end">
                    <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-all pointer-events-none">
                       <div className="bg-zinc-900 text-white text-[10px] font-bold py-1 px-3 rounded-full whitespace-nowrap">
                          ₹ {day.revenue.toLocaleString()}
                       </div>
                    </div>
                    <div 
                      className={`w-full rounded-t-2xl transition-all duration-700 bg-zinc-50 group-hover:bg-primary`}
                      style={{ height: `${Math.max(height, 5)}%` }}
                    />
                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                       {new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short' })}
                    </p>
                  </div>
                );
             })}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-[2.5rem] border border-zinc-100 p-8 shadow-sm">
          <h3 className="text-xl font-bold text-zinc-900 tracking-tight font-primary mb-6">Top Performers</h3>
          <div className="space-y-6">
             {data.topProducts.map((product, index) => (
               <div key={product.name} className="flex items-center gap-4 group">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm ${
                    index === 0 ? 'bg-amber-100 text-amber-600' : 
                    index === 1 ? 'bg-slate-100 text-slate-600' : 
                    'bg-zinc-100 text-zinc-400'
                  }`}>
                    {index + 1 === 1 ? <Medal className="w-5 h-5" /> : index + 1}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-zinc-900 group-hover:text-primary transition-colors">{product.name}</h4>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{product.total_sold} units sold</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-zinc-900">₹ {product.revenue.toLocaleString()}</p>
                    <div className="w-16 h-1 bg-zinc-100 rounded-full mt-1.5 overflow-hidden">
                       <div className="h-full bg-primary" style={{ width: `${(product.revenue / data.topProducts[0].revenue) * 100}%` }} />
                    </div>
                  </div>
               </div>
             ))}

             {data.topProducts.length === 0 && (
               <div className="text-center py-10">
                  <Package className="w-10 h-10 text-zinc-100 mx-auto mb-2" />
                  <p className="text-xs text-zinc-400 font-medium italic">No sales data recorded yet.</p>
               </div>
             )}
          </div>

          <button className="w-full mt-10 py-4 bg-zinc-50 hover:bg-zinc-100 rounded-3xl text-[10px] font-bold uppercase tracking-widest text-zinc-600 transition-all flex items-center justify-center gap-2 group font-primary">
             View Full Inventory
             <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
