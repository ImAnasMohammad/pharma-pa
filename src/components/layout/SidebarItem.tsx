"use client";
import React from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarItemProps {
  href: string;
  icon: React.ReactNode;
  label: string;
  exact?: boolean;
}

export default function SidebarItem({ href, icon, label, exact = false }: SidebarItemProps) {
  const pathname = usePathname();
  
  const isActive = exact 
    ? pathname === href 
    : pathname.startsWith(href) && (
        (href !== "/admin" && href !== "/employee") || 
        pathname === href
      );

  const isFinalActive = isActive;

  return (
    <Link 
      href={href} 
      className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-all group relative ${
        isFinalActive 
          ? "text-medical-blue" 
          : "text-zinc-600 hover:text-medical-blue hover:bg-medical-blue/5"
      }`}
    >
       {isFinalActive && (
         <div className="absolute left-0 w-1 h-6 bg-medical-blue rounded-r-full" />
       )}
       <div className={`${isFinalActive ? "text-medical-blue" : "text-zinc-400 group-hover:text-medical-blue"}`}>
          {icon}
       </div>
       {label}
    </Link>
  );
}
