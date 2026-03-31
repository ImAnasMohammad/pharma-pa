import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { 
  User, 
  MapPin, 
  Settings, 
  Bell, 
  CreditCard, 
  ChevronRight,
  Shield
} from "lucide-react";
import Link from "next/link";

export default async function CustomerProfile() {
  const session: any = await getServerSession(authOptions);

  if (!session) return null;

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 space-y-12">
      <div className="flex items-center gap-8">
        <div className="w-24 h-24 bg-medical-blue/10 rounded-full flex items-center justify-center text-medical-blue border-2 border-white shadow-xl">
           <User className="w-12 h-12" />
        </div>
        <div>
           <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">{session.user.name}</h1>
           <p className="text-zinc-500">{session.user.email}</p>
           <div className="flex gap-2 mt-4">
              <span className="px-3 py-1 bg-zinc-100 text-zinc-500 text-[10px] font-bold rounded-full border border-zinc-200 uppercase tracking-widest leading-none">
                 {session.user.role}
              </span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <ProfileLink 
            href="/profile/orders" 
            title="My Orders" 
            desc="Track, return, or buy items again" 
            icon={<Shield className="w-5 h-5" />} 
         />
         <ProfileLink 
            href="/profile/address" 
            title="Shipping Addresses" 
            desc="Manage your delivery locations" 
            icon={<MapPin className="w-5 h-5" />} 
         />
         <ProfileLink 
            href="/profile/settings" 
            title="Account Settings" 
            desc="Update profile, email, and security" 
            icon={<Settings className="w-5 h-5" />} 
         />
         <ProfileLink 
            href="/profile/notifications" 
            title="Notifications" 
            desc="Prescription alerts and order updates" 
            icon={<Bell className="w-5 h-5" />} 
         />
      </div>

      <div className="glass rounded-3xl p-8 border border-zinc-100 overflow-hidden divide-y divide-zinc-50">
         <div className="pb-6">
            <h3 className="font-bold text-zinc-900 mb-1">Security & Privacy</h3>
            <p className="text-sm text-zinc-500">Manage your data and security preferences.</p>
         </div>
         <div className="py-6 flex items-center justify-between group cursor-pointer hover:bg-zinc-50/50 px-2 rounded-xl transition-all">
            <div className="flex gap-4">
               <Shield className="w-5 h-5 text-zinc-400 group-hover:text-medical-blue" />
               <span className="text-sm font-bold text-zinc-700">Two-Factor Authentication</span>
            </div>
            <span className="text-xs font-bold text-red-500 px-2 py-0.5 bg-red-50 rounded uppercase tracking-tighter">Off</span>
         </div>
         <div className="pt-6 flex items-center justify-between group cursor-pointer hover:bg-zinc-50/50 px-2 rounded-xl transition-all">
            <div className="flex gap-4">
               <CreditCard className="w-5 h-5 text-zinc-400 group-hover:text-medical-blue" />
               <span className="text-sm font-bold text-zinc-700">Payment Methods</span>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-300" />
         </div>
      </div>
    </div>
  );
}

function ProfileLink({ href, title, desc, icon }: any) {
  return (
    <Link href={href} className="group card-premium flex items-start gap-4">
       <div className="p-3 bg-zinc-50 rounded-2xl group-hover:bg-medical-blue group-hover:text-white transition-all text-zinc-400 border border-zinc-100 shadow-sm">
          {icon}
       </div>
       <div className="flex-1">
          <h4 className="font-bold text-zinc-900 leading-none mb-1 group-hover:text-medical-blue transition-colors">{title}</h4>
          <p className="text-sm text-zinc-400 font-medium">{desc}</p>
       </div>
       <ChevronRight className="w-5 h-5 text-zinc-200 mt-1" />
    </Link>
  );
}
