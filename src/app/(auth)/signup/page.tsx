"use client";

import Link from "next/link";
import { Mail, Lock, User, ArrowRight, ChevronLeft } from "lucide-react";

export default function SignupPage() {
  return (
    <div className="min-h-screen flex flex-col md:flex-row-reverse overflow-hidden selection:bg-primary selection:text-white font-sans bg-[var(--background)]">
      
      {/* Right Side (Image on right for Signup for visual variety) */}
      <div className="hidden md:flex md:w-1/2 lg:w-[50%] relative overflow-hidden group">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-[20s] group-hover:scale-110 ease-out"
          style={{ backgroundImage: "url('/images/auth-bg.png')" }}
        />
        {/* Premium Overlay Mesh - Adjusted for Contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent backdrop-blur-[1px]" />
        
        {/* Floating Branding - Added Drop Shadow */}
        <div className="relative z-20 flex flex-col justify-between h-full p-12 lg:p-20 text-white drop-shadow-2xl">
          <Link href="/" className="inline-flex items-center gap-3 group/logo">
            <div className="w-12 h-12 rounded-2xl bg-white text-primary flex items-center justify-center font-bold text-2xl shadow-2xl transition-transform group-hover/logo:scale-105">P</div>
            <span className="text-2xl font-serif font-bold tracking-tight">PharmaNova</span>
          </Link>
          
          <div className="max-w-md animate-in slide-in-from-right duration-1000 drop-shadow-lg">
            <h2 className="text-5xl lg:text-6xl font-serif font-bold leading-tight mb-6">
              Join the <br/>
              <span className="italic opacity-100 text-white">Elite Network.</span>
            </h2>
            <p className="text-xl text-white/90 leading-relaxed font-light">
              Create your clinical identity and start managing your pharmacy operations with the world's most advanced digital platform.
            </p>
          </div>
          
          <div className="flex items-center gap-4 text-sm font-medium opacity-60">
            <span>&copy; 2026 PharmaNova Platform</span>
            <span className="w-1 h-1 rounded-full bg-white/40" />
            <span>Excellence Guaranteed</span>
          </div>
        </div>
      </div>

      {/* Left Side: Simple Clean Signup Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-12 lg:p-20 relative bg-white">
        {/* Mobile Logo Only */}
        <div className="md:hidden mb-12">
           <Link href="/" className="flex flex-col items-center gap-3">
             <div className="w-16 h-16 rounded-[1.5rem] bg-primary text-white flex items-center justify-center font-bold text-3xl shadow-xl">P</div>
             <span className="text-2xl font-serif font-bold text-primary">PharmaNova</span>
           </Link>
        </div>

        <div className="w-full max-w-lg animate-in fade-in slide-in-from-left duration-700">
          {/* Header */}
          <div className="mb-10 text-center md:text-left">
             <Link href="/login" className="inline-flex items-center gap-2 text-primary text-sm font-bold mb-6 hover:underline underline-offset-4">
                <ChevronLeft className="w-4 h-4" /> Back to Sign In
             </Link>
            <h1 className="text-4xl font-serif font-bold text-[var(--foreground)] tracking-tight mb-3">
              Create Account
            </h1>
            <p className="text-[var(--foreground)]/60 text-lg">
              Start your journey with PharmaNova today.
            </p>
          </div>

          {/* Form */}
          <form className="grid grid-cols-1 md:grid-cols-2 gap-6" action="#" method="POST" onSubmit={(e) => e.preventDefault()}>
            <div className="md:col-span-2 space-y-2">
              <label htmlFor="name" className="block text-sm font-bold text-[var(--foreground)]/70 ml-1">
                Full Name
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                  <User className="h-5 w-5" />
                </div>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  className="block w-full pl-11 pr-4 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl text-[var(--foreground)] placeholder:text-slate-400 focus:ring-4 focus:ring-primary/5 focus:border-primary/40 focus:bg-white transition-all duration-300 outline-none"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div className="md:col-span-2 space-y-2">
              <label htmlFor="email" className="block text-sm font-bold text-[var(--foreground)]/70 ml-1">
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="block w-full pl-11 pr-4 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl text-[var(--foreground)] placeholder:text-slate-400 focus:ring-4 focus:ring-primary/5 focus:border-primary/40 focus:bg-white transition-all duration-300 outline-none"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-bold text-[var(--foreground)]/70 ml-1">
                Password
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="block w-full pl-11 pr-4 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl text-[var(--foreground)] placeholder:text-slate-400 focus:ring-4 focus:ring-primary/5 focus:border-primary/40 focus:bg-white transition-all duration-300 outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="confirm-password" className="block text-sm font-bold text-[var(--foreground)]/70 ml-1">
                Confirm
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  id="confirm-password"
                  name="confirm-password"
                  type="password"
                  required
                  className="block w-full pl-11 pr-4 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl text-[var(--foreground)] placeholder:text-slate-400 focus:ring-4 focus:ring-primary/5 focus:border-primary/40 focus:bg-white transition-all duration-300 outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="button"
              className="md:col-span-2 group relative w-full flex justify-center items-center py-4 px-6 border border-transparent text-base font-bold rounded-2xl text-white bg-primary hover:shadow-xl hover:shadow-primary/20 focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all duration-300 overflow-hidden active:scale-[0.98] mt-4"
            >
              <span className="relative z-10 flex items-center gap-2">
                Create Account
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-primary via-[oklch(0.55_0.25_250)] to-primary translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-500" />
            </button>
          </form>

          {/* Footer */}
          <div className="mt-12 text-center md:text-left">
            <p className="text-sm text-slate-500 font-medium tracking-wide">
              By joining, you agree to our <Link href="#" className="underline font-bold text-slate-700">Terms</Link> and <Link href="#" className="underline font-bold text-slate-700">Privacy Policy</Link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
