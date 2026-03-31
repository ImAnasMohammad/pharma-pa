"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Lock, ArrowRight, ChevronLeft } from "lucide-react";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col md:flex-row overflow-hidden selection:bg-primary selection:text-white font-sans bg-[var(--background)]">
      
      {/* Left Side: Immersive Cinematic Image (Hidden on mobile) */}
      <div className="hidden md:flex md:w-1/2 lg:w-[55%] relative overflow-hidden group">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-[20s] group-hover:scale-110 ease-out"
          style={{ backgroundImage: "url('/images/auth-bg.png')" }}
        />
        {/* Premium Overlay Mesh - Adjusted for better contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent backdrop-blur-[1px]" />
        
        {/* Floating Branding on the image side */}
        <div className="relative z-20 flex flex-col justify-between h-full p-12 lg:p-20 text-white drop-shadow-2xl">
          <Link href="/" className="inline-flex items-center gap-3 group/logo">
            <div className="w-12 h-12 rounded-2xl bg-white text-primary flex items-center justify-center font-bold text-2xl shadow-2xl transition-transform group-hover/logo:scale-105">P</div>
            <span className="text-2xl font-serif font-bold tracking-tight">PharmaNova</span>
          </Link>
          
          <div className="max-w-md animate-in slide-in-from-left duration-1000 drop-shadow-lg">
            <h2 className="text-5xl lg:text-6xl font-serif font-bold leading-tight mb-6">
              Precision in <br/>
              <span className="italic opacity-100 text-white">Every Pixel.</span>
            </h2>
            <p className="text-xl text-white/90 leading-relaxed font-light">
              Experience the future of pharmaceutical management with our premium, high-performance platform designed for elite clinical operations.
            </p>
          </div>
          
          <div className="flex items-center gap-4 text-sm font-medium opacity-60">
            <span>&copy; 2026 PharmaNova Platform</span>
            <span className="w-1 h-1 rounded-full bg-white/40" />
            <span>Excellence Guaranteed</span>
          </div>
        </div>
      </div>

      {/* Right Side: Simple Clean Login Card */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-12 lg:p-20 relative bg-white">
        {/* Mobile Logo Only */}
        <div className="md:hidden mb-12">
           <Link href="/" className="flex flex-col items-center gap-3">
             <div className="w-16 h-16 rounded-[1.5rem] bg-primary text-white flex items-center justify-center font-bold text-3xl shadow-xl">P</div>
             <span className="text-2xl font-serif font-bold text-primary">PharmaNova</span>
           </Link>
        </div>

        <div className="w-full max-w-md animate-in fade-in slide-in-from-right duration-700">
          {/* Header */}
          <div className="mb-10 text-center md:text-left">
            <h1 className="text-4xl font-serif font-bold text-[var(--foreground)] tracking-tight mb-3">
              Sign In
            </h1>
            <p className="text-[var(--foreground)]/60 text-lg">
              Welcome back. Please enter your details.
            </p>
          </div>

          {/* Form */}
          <form className="space-y-6" action="#" method="POST" onSubmit={(e) => e.preventDefault()}>
            <div className="space-y-2">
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
              <div className="flex items-center justify-between ml-1">
                <label htmlFor="password" className="block text-sm font-bold text-[var(--foreground)]/70">
                  Password
                </label>
                <Link href="#" className="text-sm font-bold text-primary hover:underline underline-offset-4">
                  Forgot password?
                </Link>
              </div>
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

            <button
              type="button"
              onClick={() => alert("Credentials login not implemented yet. Please use Google Login.")}
              className="group relative w-full flex justify-center items-center py-4 px-6 border border-transparent text-base font-bold rounded-2xl text-white bg-primary hover:shadow-xl hover:shadow-primary/20 focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all duration-300 overflow-hidden active:scale-[0.98]"
            >
              <span className="relative z-10 flex items-center gap-2">
                Sign In
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-primary via-[oklch(0.55_0.25_250)] to-primary translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-500" />
            </button>
          </form>

          {/* Divider */}
          <div className="my-8 relative">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-slate-100"></div>
            </div>
            <div className="relative flex justify-center text-xs font-bold uppercase tracking-widest text-slate-400">
              <span className="bg-white px-4">Or continue with</span>
            </div>
          </div>

          {/* Social */}
          <button 
            onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
            className="w-full flex items-center justify-center gap-3 px-6 py-4 border border-slate-200 rounded-2xl bg-white hover:bg-slate-50 hover:border-slate-300 transition-all font-bold text-slate-700 hover:shadow-sm active:scale-[0.98]"
          >
            <svg className="h-5 w-5" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M12.0003 4.75C13.7703 4.75 15.3553 5.36002 16.6053 6.54998L20.0303 3.125C17.9502 1.19 15.2353 0 12.0003 0C7.31028 0 3.25527 2.69 1.28027 6.60998L5.27028 9.70498C6.21525 6.86002 8.87028 4.75 12.0003 4.75Z" fill="#EA4335" />
              <path d="M23.49 12.275C23.49 11.49 23.415 10.73 23.3 10H12V14.51H18.47C18.18 15.99 17.34 17.25 16.08 18.1L19.945 21.1C22.2 19.01 23.49 15.92 23.49 12.275Z" fill="#4285F4" />
              <path d="M5.26498 14.2949C5.02498 13.5699 4.88501 12.7999 4.88501 11.9999C4.88501 11.1999 5.01998 10.4299 5.26498 9.7049L1.275 6.60986C0.46 8.22986 0 10.0599 0 11.9999C0 13.9399 0.46 15.7699 1.28 17.3899L5.26498 14.2949Z" fill="#FBBC05" />
              <path d="M12.0004 24.0001C15.2404 24.0001 17.9654 22.935 19.9454 21.095L16.0804 18.095C15.0054 18.82 13.6204 19.245 12.0004 19.245C8.8704 19.245 6.21537 17.135 5.26538 14.29L1.27539 17.385C3.25539 21.31 7.3104 24.0001 12.0004 24.0001Z" fill="#34A853" />
            </svg>
            Sign in with Google
          </button>

          {/* Footer */}
          <div className="mt-12 text-center md:text-left">
            <p className="text-sm text-slate-500 font-medium">
              Don't have an account?{" "}
              <Link
                href="/signup"
                className="font-bold text-primary hover:underline underline-offset-4 ml-1 transition-colors"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
