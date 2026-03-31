import Link from "next/link";
import { ArrowLeft, Pill, HeartPulse, Activity, Brain, Bone, Baby, Sun, Moon } from "lucide-react";

export default function CategoriesPage() {
  const categories = [
    { name: "Prescription Medicines", icon: Pill, color: "text-primary" },
    { name: "Vitamins & Supplements", icon: HeartPulse, color: "text-accent" },
    { name: "Pain Relief", icon: Activity, color: "text-red-500" },
    { name: "Mental Health", icon: Brain, color: "text-purple-500" },
    { name: "Bone & Joint", icon: Bone, color: "text-amber-500" },
    { name: "Baby & Child Care", icon: Baby, color: "text-pink-500" },
    { name: "Skin Care", icon: Sun, color: "text-orange-500" },
    { name: "Sleep Aids", icon: Moon, color: "text-indigo-500" },
  ];

  return (
    <div className="min-h-screen bg-[var(--background)] py-12 px-4 sm:px-6 lg:px-8 selection:bg-primary selection:text-white">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="mb-12">
          <Link href="/" className="inline-flex items-center text-sm font-semibold text-primary hover:text-[oklch(0.4_0.25_285)] transition-colors mb-6 group">
            <ArrowLeft className="w-4 h-4 mr-2 transition-transform group-hover:-translate-x-1" />
            Back to Home
          </Link>
          <h1 className="text-4xl md:text-5xl font-extrabold text-[var(--foreground)] tracking-tight mb-4">
            Browse Categories
          </h1>
          <p className="text-lg text-[var(--foreground)]/60 max-w-2xl">
            Explore our wide range of premium healthcare products, categorized for your convenience.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categories.map((category, index) => (
            <Link 
              href={`/categories/${category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} 
              key={index}
              className="group card-premium flex flex-col items-center justify-center p-8 text-center"
            >
              <div className={`w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-lg transition-all duration-300 ${category.color} shadow-sm border border-slate-100`}>
                <category.icon className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[var(--foreground)] group-hover:text-primary transition-colors">
                {category.name}
              </h3>
              <p className="text-sm text-[var(--foreground)]/50 mt-2 font-medium bg-slate-50 px-3 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0">
                Explore Items &rarr;
              </p>
            </Link>
          ))}
        </div>

      </div>
    </div>
  );
}
