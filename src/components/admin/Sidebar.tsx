"use client";

import Link from 'next/link';
import { 
  LayoutDashboard, 
  Package, 
  Store, 
  Users, 
  ShoppingCart, 
  Settings, 
  LogOut, 
  Search,
  Bell,
  Shield,
  Image as ImageIcon,
  BarChart3
} from 'lucide-react';

export default function AdminSidebar() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/admin/dashboard' },
    { icon: Store, label: 'Branches', href: '/admin/branches' },
    { icon: Package, label: 'Medicines', href: '/admin/medicines' },
    { icon: ShoppingCart, label: 'Orders', href: '/admin/orders' },
    { icon: Users, label: 'Users', href: '/admin/customers' },
    { icon: Shield, label: 'Employees', href: '/admin/users' },
    { icon: ImageIcon, label: 'Sliders', href: '/admin/sliders' },
    { icon: BarChart3, label: 'Reports', href: '/admin/reports' },
    { icon: Settings, label: 'Settings', href: '/admin/settings' },
  ];

  return (
    <div className="w-64 h-screen bg-zinc-900 text-zinc-400 p-6 flex flex-col border-r border-zinc-800">
      <div className="flex items-center gap-2 mb-10 px-2">
        <div className="w-8 h-8 bg-primary rounded flex items-center justify-center text-white font-bold tracking-tighter">PN</div>
        <span className="text-white font-bold text-lg tracking-tight">Pharma<span className="text-primary">Nova</span></span>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => (
          <Link 
            key={item.label} 
            href={item.href}
            className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-zinc-800 hover:text-white transition-all group"
          >
            <item.icon className="w-5 h-5 group-hover:text-medical-blue transition-colors" />
            <span className="text-sm font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="pt-6 border-t border-zinc-800">
        <button className="flex items-center gap-3 px-4 py-3 w-full text-left hover:text-red-500 transition-colors">
          <LogOut className="w-5 h-5" />
          <span className="text-sm font-medium">Log Out</span>
        </button>
      </div>
    </div>
  );
}
