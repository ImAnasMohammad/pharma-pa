"use client";

import React from "react";

/**
 * Global Loading / Splash Screen
 * Features a high-end 'Liquid Glass' aesthetic with a meditative pulsing branded logo.
 */
export default function Loading() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[var(--background)] overflow-hidden">
      {/* Background Decorative Elements - Subtle Glass Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent/5 blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
      
      <div className="relative flex flex-col items-center">
        {/* Animated Branded Logo Container */}
        <div className="relative w-24 h-24 mb-8">
          {/* Outer Liquid Glass Ring */}
          <div className="absolute inset-0 rounded-[2rem] border border-primary/20 bg-white/10 backdrop-blur-md shadow-xl animate-[spin_8s_linear_infinite]" />
          
          {/* Inner Pulsing Core */}
          <div className="absolute inset-2 rounded-[1.5rem] bg-primary flex items-center justify-center shadow-2xl shadow-primary/40 animate-pulse transition-all duration-1000">
             <span className="text-4xl font-bold text-white tracking-tighter drop-shadow-sm">P</span>
          </div>
          
          {/* Shimmer Effect Overlay */}
          <div className="absolute inset-0 rounded-[2rem] overflow-hidden pointer-events-none">
            <div className="absolute top-0 left-[-100%] w-[50%] h-full bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[30deg] animate-[shimmer_2.5s_infinite]" />
          </div>
        </div>
        
        {/* Loading Text */}
        <div className="flex flex-col items-center space-y-2">
          <h2 className="text-lg font-serif font-semibold text-[var(--foreground)] tracking-wide opacity-80 animate-pulse">
            PharmaNova
          </h2>
          <div className="flex space-x-1.5 justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-bounce [animation-delay:-0.3s]" />
            <div className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-bounce [animation-delay:-0.15s]" />
            <div className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-bounce" />
          </div>
        </div>
      </div>
      
      <style jsx global>{`
        @keyframes shimmer {
          0% { left: -100%; }
          100% { left: 150%; }
        }
      `}</style>
    </div>
  );
}
