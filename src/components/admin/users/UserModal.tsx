"use client";

import { useState, useEffect } from "react";
import { X, UserPlus, Mail, Shield, Building2, Loader2, CheckCircle2, AlertCircle, Save } from "lucide-react";

interface User {
  id: number;
  name: string;
  email: string;
  role_name: string;
  branch_id?: number | null;
}

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  branches: { id: number; name: string }[];
  user?: User | null; // If provided, we are in Edit mode
}

export default function UserModal({ isOpen, onClose, onSuccess, branches, user }: UserModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role_name: "Employee",
    branch_id: ""
  });

  const isEdit = !!user;

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        role_name: user.role_name,
        branch_id: user.branch_id?.toString() || ""
      });
    } else {
      setFormData({ name: "", email: "", role_name: "Employee", branch_id: "" });
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const url = isEdit ? `/api/users/${user?.id}` : "/api/users/invite";
    const method = isEdit ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          branch_id: formData.branch_id ? parseInt(formData.branch_id) : null
        })
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || `Failed to ${isEdit ? 'update' : 'invite'} user`);

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-all animate-in fade-in duration-200">
      <div className="bg-white rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl border border-zinc-100 flex flex-col scale-in-center animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-8 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900 tracking-tight font-primary">
              {isEdit ? (formData.role_name === 'Customer' ? "Edit User Account" : "Edit Team Member") : (formData.role_name === 'Customer' ? "Create User Account" : "Invite Team Member")}
            </h2>
            <p className="text-zinc-500 text-sm mt-1">
              {isEdit ? "Update account details and access status." : (formData.role_name === 'Customer' ? "Manually create a new customer account." : "A temporary password will be sent via email.")}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-200 rounded-xl transition-colors text-zinc-400">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl flex items-center gap-3 text-sm font-medium">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Full Name</label>
              <div className="relative">
                <UserPlus className="absolute left-4 top-3.5 w-4 h-4 text-zinc-400" />
                <input 
                  required name="name" value={formData.name} onChange={handleChange}
                  placeholder="John Doe"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative group">
                <Mail className={`absolute left-4 top-3.5 w-4 h-4 ${isEdit ? 'text-zinc-300' : 'text-zinc-400'}`} />
                <input 
                  required type="email" name="email" value={formData.email} onChange={handleChange}
                  disabled={isEdit}
                  placeholder="john@example.com"
                  className={`w-full border rounded-2xl py-3.5 pl-12 pr-4 text-sm outline-none transition-all font-medium ${
                    isEdit 
                      ? 'bg-zinc-100 border-zinc-100 text-zinc-400 cursor-not-allowed select-none' 
                      : 'bg-zinc-50 border-zinc-200 text-zinc-900 focus:ring-4 focus:ring-primary/10'
                  }`}
                />
                {isEdit && (
                  <div className="absolute right-4 top-3.5">
                    <Shield className="w-4 h-4 text-zinc-300" />
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Role</label>
                <div className="relative">
                  <Shield className="absolute left-4 top-3.5 w-4 h-4 text-zinc-400" />
                  <select 
                    name="role_name" value={formData.role_name} onChange={handleChange}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3.5 pl-11 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold appearance-none"
                  >
                    <option value="Customer">Customer</option>
                    <option value="Employee">Employee</option>
                    <option value="Manager">Manager</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Assign Branch</label>
                <div className="relative">
                  <Building2 className="absolute left-4 top-3.5 w-4 h-4 text-zinc-400" />
                  <select 
                    name="branch_id" value={formData.branch_id} onChange={handleChange}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3.5 pl-11 pr-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold appearance-none"
                  >
                    <option value="">Global / All Branches</option>
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </form>

        <div className="p-8 border-t border-zinc-100 flex gap-4 bg-zinc-50/50 justify-end">
          <button onClick={onClose} className="px-8 py-3 rounded-2xl text-sm font-bold text-zinc-500 hover:bg-zinc-200 transition-all font-primary">
            Cancel
          </button>
          <button 
            onClick={handleSubmit} disabled={loading}
            className={`px-10 py-3 ${isEdit ? 'bg-zinc-900' : 'bg-primary'} text-white rounded-2xl text-sm font-bold shadow-xl hover:opacity-95 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50 font-primary`}
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isEdit ? <Save className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />)}
            {isEdit ? "Save Changes" : "Send Invitation"}
          </button>
        </div>
      </div>
    </div>
  );
}
