import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import SidebarItem from "@/components/layout/SidebarItem";
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  ShoppingBag,
  FileText, 
  Settings, 
  LogOut,
  UserCircle,
  MapPin,
  Tag,
  Truck,
  Building2,
  Image as ImageIcon,
  Box
} from "lucide-react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  const allowedRoles = ["Admin", "Manager", "Employee"];
  if (!session || !allowedRoles.includes(session.user.role)) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen bg-zinc-50/50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-zinc-200 z-50">
        <div className="flex flex-col h-full">
          <div className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-medical-blue rounded-lg flex items-center justify-center text-white font-bold">P</div>
              <span className="text-lg font-bold text-zinc-900">Admin Panel</span>
            </div>
          </div>

          <nav className="flex-1 px-4 space-y-1 overflow-y-auto max-h-[calc(100vh-250px)]">
            <div className="pb-2 mb-2 border-b border-zinc-100">
              <p className="px-3 text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Core</p>
              <SidebarItem href="/admin" icon={<LayoutDashboard className="w-4 h-4" />} label="Dashboard" exact />
              <SidebarItem href="/admin/orders" icon={<ShoppingBag className="w-4 h-4" />} label="Global Orders" />
            </div>

            <div className="pb-2 mb-2 border-b border-zinc-100">
              <p className="px-3 text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Inventory Management</p>
              <SidebarItem href="/admin/inventory" icon={<Box className="w-4 h-4" />} label="Inventory Stocks" />
              <SidebarItem href="/admin/medicines" icon={<Package className="w-4 h-4" />} label="Medicines Master" />
              <SidebarItem href="/admin/categories" icon={<Tag className="w-4 h-4" />} label="Categories" />
            </div>

            <div className="pb-2 mb-2 border-b border-zinc-100">
              <p className="px-3 text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">External Partners</p>
              <SidebarItem href="/admin/branches" icon={<MapPin className="w-4 h-4" />} label="Branches" />
              <SidebarItem href="/admin/suppliers" icon={<Building2 className="w-4 h-4" />} label="Suppliers" />
              <SidebarItem href="/admin/delivery-partners" icon={<Truck className="w-4 h-4" />} label="Deliveries" />
            </div>

            <div className="pb-2 mb-2 border-b border-zinc-100">
              <p className="px-3 text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">System Settings</p>
              <SidebarItem href="/admin/users" icon={<Users className="w-4 h-4" />} label="Employees & RBAC" />
              <SidebarItem href="/admin/user-list" icon={<UserCircle className="w-4 h-4" />} label="User Accounts" />
              <SidebarItem href="/admin/sliders" icon={<ImageIcon className="w-4 h-4" />} label="Home Sliders" />
              <SidebarItem href="/admin/reports" icon={<FileText className="w-4 h-4" />} label="System Reports" />
            </div>
          </nav>

          <div className="p-4 border-t border-zinc-100">
            <div className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-zinc-600 mb-2">
              <UserCircle className="w-5 h-5" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-zinc-900">{session.user.name}</span>
                <span className="text-[10px] text-zinc-500">Administrator</span>
              </div>
            </div>
            <Link href="/" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <LogOut className="w-4 h-4" />
              Exit Admin
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 flex-1 p-8">
        {children}
      </main>
    </div>
  );
}
