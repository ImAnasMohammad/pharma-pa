"use client";

import Link from 'next/link';
import { Search, ShoppingCart, User, Menu, Heart } from 'lucide-react';
import { useState } from 'react';
import { useAppSelector } from '@/store/hooks';
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const cartItems = useAppSelector((state) => state.cart.items);
  const { data: session } = useSession();

  return (
    <nav className="sticky top-0 z-50 glass border-b border-zinc-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-medical-blue rounded-lg flex items-center justify-center text-white font-bold text-xl uppercase">
                P
              </div>
              <span className="text-xl font-bold tracking-tight text-zinc-900">Pharma<span className="text-medical-blue">Nova</span></span>
            </Link>
          </div>

          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <input 
                type="text" 
                placeholder="Search medicines, generic names..." 
                className="w-full bg-zinc-100 border-none rounded-full py-2 pl-10 pr-4 focus:ring-2 focus:ring-medical-blue transition-all"
              />
              <Search className="absolute left-3 top-2.5 w-5 h-5 text-zinc-400" />
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/medicines" className="text-sm font-medium text-zinc-600 hover:text-medical-blue transition-colors">Medicines</Link>
            <Link href="/categories" className="text-sm font-medium text-zinc-600 hover:text-medical-blue transition-colors">Categories</Link>
            
            {session?.user?.role === "Admin" && (
              <Link href="/admin" className="text-sm font-bold text-medical-blue bg-medical-blue/5 px-3 py-1.5 rounded-lg hover:bg-medical-blue/10 transition-colors">Admin Dashboard</Link>
            )}
            
            {(session?.user?.role === "Employee" || session?.user?.role === "Manager") && (
              <Link href="/employee" className="text-sm font-bold text-medical-blue bg-medical-blue/5 px-3 py-1.5 rounded-lg hover:bg-medical-blue/10 transition-colors">Employee Portal</Link>
            )}
            <div className="h-4 w-px bg-zinc-200"></div>
            <Link href="/cart" className="relative text-zinc-600 hover:text-medical-blue transition-colors">
              <ShoppingCart className="w-6 h-6" />
              {cartItems.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-health-green text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {cartItems.reduce((total, item) => total + item.quantity, 0)}
                </span>
              )}
            </Link>

            {session ? (
              <div className="flex items-center gap-4 border-l border-zinc-200 pl-6">
                <Link href="/profile" className="flex flex-col text-right group">
                  <span className="text-sm font-bold text-zinc-900 leading-none group-hover:text-medical-blue transition-colors">{session.user?.name || "User"}</span>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-tighter mt-1 hover:underline">My Account</span>
                </Link>
                <div className="h-8 w-px bg-zinc-100 mx-2"></div>
                <button 
                  onClick={() => signOut()}
                  className="text-xs font-bold text-zinc-400 hover:text-red-500 transition-colors uppercase tracking-widest"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link href="/login" className="flex items-center gap-2 text-sm font-medium text-zinc-900 border border-zinc-200 px-4 py-2 rounded-full hover:bg-zinc-50 transition-colors">
                <User className="w-4 h-4" />
                Sign In
              </Link>
            )}
          </div>

          <div className="md:hidden flex items-center gap-4">
            <ShoppingCart className="w-6 h-6 text-zinc-600" />
            <button onClick={() => setIsMenuOpen(!isMenuOpen)}>
              <Menu className="w-6 h-6 text-zinc-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMenuOpen && (
        <div className="md:hidden glass border-t border-zinc-100 px-4 py-6 space-y-6">
          <div className="space-y-4">
            <Link href="/medicines" onClick={() => setIsMenuOpen(false)} className="block text-base font-medium text-zinc-900">Medicines</Link>
            <Link href="/categories" onClick={() => setIsMenuOpen(false)} className="block text-base font-medium text-zinc-900">Categories</Link>
            <Link href="/cart" onClick={() => setIsMenuOpen(false)} className="flex items-center justify-between text-base font-medium text-zinc-900">
              Cart
              {cartItems.length > 0 && (
                <span className="bg-health-green text-white text-[10px] font-bold px-2 py-1 rounded-full">
                  {cartItems.reduce((total, item) => total + item.quantity, 0)} Items
                </span>
              )}
            </Link>
          </div>

          <div className="pt-6 border-t border-zinc-100">
             {session ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-medical-blue/10 text-medical-blue rounded-full flex items-center justify-center font-bold">
                    {session.user?.name?.[0] || <User className="w-5 h-5" />}
                  </div>
                  <div>
                    <span className="block text-sm font-bold text-zinc-900">{session.user?.name || "User"}</span>
                    <span className="block text-xs text-zinc-500">{session.user?.email}</span>
                  </div>
                </div>
                <button 
                  onClick={() => { signOut(); setIsMenuOpen(false); }}
                  className="w-full text-center text-sm font-bold text-red-500 hover:text-red-600 border border-red-100 transition-colors px-4 py-3 rounded-xl hover:bg-red-50"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link 
                href="/login" 
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center justify-center gap-2 text-sm font-bold text-white bg-medical-blue px-4 py-3 rounded-xl hover:bg-medical-blue/90 transition-colors"
              >
                <User className="w-4 h-4" />
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
