import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import SidebarItem from "@/components/layout/SidebarItem";
import { 
  Package, 
  ShoppingCart, 
  LayoutDashboard,
  LogOut,
  Microscope,
  Box,
  UserCircle
} from "lucide-react";

export default async function EmployeeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session: any = await getServerSession(authOptions);

  // Manager and Employee can access this
  if (!session || !["Admin", "Manager", "Employee"].includes(session.user.role)) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen bg-zinc-50/50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-zinc-200 z-50 print-hidden">
        <div className="flex flex-col h-full">
          <div className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-medical-blue rounded-lg flex items-center justify-center text-white font-bold">P</div>
              <span className="text-lg font-bold text-zinc-900">Branch Portal</span>
            </div>
          </div>

          <nav className="flex-1 px-4 space-y-1">
            <SidebarItem href="/employee" icon={<LayoutDashboard className="w-4 h-4" />} label="Home" exact />
            <SidebarItem href="/employee/inventory" icon={<Box className="w-4 h-4" />} label="Branch Stock" />
            <SidebarItem href="/employee/medicines" icon={<Package className="w-4 h-4" />} label="Medicines Master" />
            <SidebarItem href="/employee/orders" icon={<ShoppingCart className="w-4 h-4" />} label="Manage Orders" />
          </nav>

          <div className="p-4 border-t border-zinc-100">
            <div className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-zinc-600 mb-2">
              <UserCircle className="w-5 h-5" />
              <div className="flex flex-col text-left">
                <span className="text-xs font-bold text-zinc-900">{session.user.name}</span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-tighter">{session.user.role}</span>
              </div>
            </div>
            <Link href="/" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <LogOut className="w-4 h-4" />
              Exit Portal
            </Link>
          </div>
        </div>
      </aside>

      <main className="ml-64 flex-1 min-h-screen print:ml-0 print:p-0">
        <header className="bg-white border-b border-zinc-100 px-8 py-4 flex justify-between items-center sticky top-0 z-40 print-hidden">
           <div className="flex items-center gap-3">
              <Microscope className="w-5 h-5 text-medical-blue" />
              <span className="font-bold text-zinc-800">Terminal: {session.user.branchId || 'Main Branch'}</span>
           </div>
           <div className="flex items-center gap-4 text-xs font-bold text-zinc-400 uppercase tracking-widest bg-zinc-50 px-3 py-1 rounded-lg border border-zinc-100">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              Connected
           </div>
        </header>
        
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
