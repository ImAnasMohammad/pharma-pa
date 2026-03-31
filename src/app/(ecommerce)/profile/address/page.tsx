import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { 
  MapPin, 
  Plus, 
  MoreVertical, 
  Home, 
  Briefcase,
  CheckCircle2
} from "lucide-react";
import Link from "next/link";

export default async function AddressBook() {
  const session: any = await getServerSession(authOptions);
  
  if (!session) return null;

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <nav className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2 mb-4">
            <Link href="/profile" className="hover:text-medical-blue transition-colors">Profile</Link>
            <span>/</span>
            <span className="text-medical-blue">Address Book</span>
          </nav>
          <h1 className="text-4xl font-bold text-zinc-900 tracking-tight">Your Addresses</h1>
          <p className="text-zinc-500 mt-1">Manage your saved shipping and billing locations.</p>
        </div>
        <button className="flex items-center gap-2 bg-zinc-900 text-white px-6 py-3 rounded-full font-bold text-sm tracking-tight hover:bg-black transition-all shadow-lg shadow-zinc-200">
           <Plus className="w-4 h-4" />
           Add New Address
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8">
         {/* Sample Data */}
         <AddressCard 
            label="Home" 
            name={session.user.name} 
            address="123 Pharma Lane, Apt 4B" 
            city="New York, NY 10001" 
            phone="+1 (555) 000-1111"
            isDefault
            icon={<Home className="w-4 h-4" />}
         />
         <AddressCard 
            label="Work" 
            name={session.user.name} 
            address="456 Enterprise Plaza, Floor 12" 
            city="Brooklyn, NY 11201" 
            phone="+1 (555) 000-2222"
            icon={<Briefcase className="w-4 h-4" />}
         />
      </div>

      <div className="bg-zinc-50 rounded-3xl p-10 mt-12 border border-zinc-100 flex items-center gap-8">
         <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-medical-blue shadow-sm">
            <MapPin className="w-8 h-8" />
         </div>
         <div className="flex-1">
            <h3 className="font-bold text-zinc-900">Add More Locations</h3>
            <p className="text-sm text-zinc-500">Save your clinic, gym, or family addresses for faster checkout.</p>
         </div>
         <button className="text-sm font-bold text-medical-blue hover:underline">Learn more about delivery</button>
      </div>
    </div>
  );
}

function AddressCard({ label, name, address, city, phone, isDefault, icon }: any) {
  return (
    <div className={`card-premium relative group border-2 transition-all ${isDefault ? 'border-medical-blue bg-medical-blue/[0.01]' : 'border-zinc-100 hover:border-zinc-200'}`}>
       {isDefault && (
          <div className="absolute top-4 right-4 flex items-center gap-1 text-[10px] font-bold text-medical-blue uppercase tracking-widest bg-white border border-medical-blue/20 px-2 py-1 rounded-md shadow-sm">
             <CheckCircle2 className="w-3 h-3" /> Default
          </div>
       )}
       
       <div className="flex items-center gap-3 mb-6">
          <div className={`p-2.5 rounded-xl ${isDefault ? 'bg-medical-blue text-white shadow-lg shadow-medical-blue/20' : 'bg-zinc-100 text-zinc-400 border border-zinc-200'}`}>
             {icon}
          </div>
          <span className="font-bold text-zinc-900">{label}</span>
       </div>

       <div className="space-y-1">
          <p className="font-bold text-zinc-900 text-sm">{name}</p>
          <p className="text-zinc-500 text-sm font-medium leading-relaxed">{address}<br />{city}</p>
          <p className="text-xs text-zinc-400 pt-3 font-bold uppercase tracking-wider">Phone: {phone}</p>
       </div>

       <div className="mt-8 pt-6 border-t border-zinc-50 flex gap-4">
          <button className="text-xs font-bold text-zinc-900 hover:text-medical-blue transition-colors">Edit Address</button>
          <div className="w-px h-3 bg-zinc-200 mt-0.5"></div>
          <button className="text-xs font-bold text-zinc-400 hover:text-red-500 transition-colors">Remove</button>
       </div>
    </div>
  );
}
