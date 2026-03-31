"use client";

import { useState, useEffect } from "react";
import { X, Save, AlertCircle, Loader2, Pill, Box, DollarSign, FileText } from "lucide-react";
import SearchableSelect from "@/components/ui/SearchableSelect";

const DOSAGE_FORMS = [
  { id: "Tablets", name: "Tablets" },
  { id: "Capsules", name: "Capsules" },
  { id: "Syrup", name: "Syrup" },
  { id: "Suspension", name: "Suspension" },
  { id: "Injection", name: "Injection" },
  { id: "Cream / Ointment", name: "Cream / Ointment" },
  { id: "Drops", name: "Drops" },
  { id: "Inhaler", name: "Inhaler" },
  { id: "Powder", name: "Powder" },
  { id: "Gel", name: "Gel" },
  { id: "Lotion", name: "Lotion" },
  { id: "Spray", name: "Spray" },
  { id: "Patches", name: "Patches" }
];

interface Category {
  id: number;
  name: string;
  image_url?: string;
}

interface MedicineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  medicine?: any; // Optional medicine for editing
}

export default function MedicineModal({ isOpen, onClose, onSuccess, medicine }: MedicineModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    generic_name: "",
    brand: "",
    manufacturer: "",
    category_id: "",
    price: "",
    sku: "",
    barcode: "",
    dosage_form: "",
    strength: "",
    description: "",
    prescription_required: false
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
      if (medicine) {
        setFormData({
          name: medicine.name || "",
          generic_name: medicine.generic_name || "",
          brand: medicine.brand || "",
          manufacturer: medicine.manufacturer || "",
          category_id: String(medicine.category_id || ""),
          price: String(medicine.price || ""),
          sku: medicine.sku || "",
          barcode: medicine.barcode || "",
          dosage_form: medicine.dosage_form || "",
          strength: medicine.strength || "",
          description: medicine.description || "",
          prescription_required: !!medicine.prescription_required
        });
        setImagePreview(medicine.image_url || null);
      } else {
        // Reset for new medicine
        setFormData({
          name: "", generic_name: "", brand: "", manufacturer: "",
          category_id: "", price: "", sku: "", barcode: "",
          dosage_form: "", strength: "", description: "", prescription_required: false
        });
        setImagePreview(null);
        setImageFile(null);
      }
    }
  }, [isOpen, medicine]);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      const flattened: Category[] = [];
      const traverse = (nodes: any[]) => {
        nodes.forEach(node => {
          flattened.push({ 
            id: node.id, 
            name: node.name,
            image_url: node.image_url 
          });
          if (node.children?.length > 0) traverse(node.children);
        });
      };
      if (Array.isArray(data)) traverse(data);
      setCategories(flattened);
    } catch (err) {
      console.error("Failed to load categories:", err);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        formDataToSend.append(key, String(value));
      });
      if (imageFile) {
        formDataToSend.append("image", imageFile);
      }

      const url = medicine ? `/api/medicines/${medicine.id}` : "/api/medicines";
      const method = medicine ? "PATCH" : "POST";

      const res = await fetch(url, {
        method: method,
        body: formDataToSend
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || `Failed to ${medicine ? 'update' : 'add'} medicine`);

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setError("Please select an image file.");
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl border border-zinc-100 flex flex-col">
        {/* Header */}
        <div className="p-8 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900 tracking-tight font-primary">
              {medicine ? 'Edit Medicine' : 'Medicine Master Form'}
            </h2>
            <p className="text-zinc-500 text-sm mt-1">
              {medicine ? `Updating details for ${medicine.name}` : 'Register new therapeutic products into the global inventory.'}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-zinc-200 rounded-xl transition-colors text-zinc-400 hover:text-zinc-900"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl flex items-center gap-3 text-sm font-medium">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Section: Basic Identity */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-primary">
              <Pill className="w-5 h-5" />
              <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-900">Clinical Identity</h3>
            </div>

            {/* Image Upload Area */}
            <div className="flex items-start gap-6 p-6 bg-zinc-50 rounded-[2rem] border border-zinc-100">
              <div className="w-24 h-24 bg-white rounded-2xl border-2 border-dashed border-zinc-200 flex items-center justify-center overflow-hidden flex-shrink-0 relative group">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <Box className="w-8 h-8 text-zinc-300" />
                )}
                <label className="absolute inset-0 bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-[10px] font-bold uppercase tracking-widest">
                  Change
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
              </div>
              <div className="flex-1 space-y-1 pt-1">
                <h4 className="text-sm font-bold text-zinc-900">Medicine Visual Asset</h4>
                <p className="text-xs text-zinc-500">Upload a high-quality image of the packaging or tablet. Recommended: 800x800px.</p>
                <div className="pt-2">
                   <label className="inline-flex items-center px-4 py-2 bg-white border border-zinc-200 rounded-xl text-[10px] font-bold text-zinc-900 uppercase tracking-widest cursor-pointer hover:bg-zinc-50 transition-all shadow-sm">
                     Choose File
                     <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                   </label>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Official Medicine Name *</label>
                <input 
                  required name="name" value={formData.name} onChange={handleChange}
                  placeholder="e.g., Amoxicillin"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 px-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Generic / Scientific Name</label>
                <input 
                  name="generic_name" value={formData.generic_name} onChange={handleChange}
                  placeholder="Active chemical name"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 px-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Brand Name / Manufacturer</label>
                <div className="grid grid-cols-2 gap-2">
                  <input 
                    name="brand" value={formData.brand} onChange={handleChange}
                    placeholder="Brand"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 px-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                  />
                  <input 
                    name="manufacturer" value={formData.manufacturer} onChange={handleChange}
                    placeholder="Manufacturer"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 px-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                  />
                </div>
              </div>

              <div className="md:col-span-1">
                <SearchableSelect 
                  label="Category Assignment"
                  options={categories}
                  value={formData.category_id}
                  onChange={(val) => setFormData(prev => ({ ...prev, category_id: String(val) }))}
                  placeholder="Select category"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Dosage & Strength</label>
                <div className="grid grid-cols-2 gap-2">
                   <SearchableSelect 
                    options={DOSAGE_FORMS}
                    value={formData.dosage_form}
                    onChange={(val) => setFormData(prev => ({ ...prev, dosage_form: String(val) }))}
                    placeholder="Form"
                  />
                  <input 
                    name="strength" value={formData.strength} onChange={handleChange}
                    placeholder="Strength (e.g. 500mg)"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 px-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                  />
                </div>
              </div>
            </div>
          </div>


          {/* Section: Pricing & Description */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-primary">
              <DollarSign className="w-5 h-5" />
              <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-900">Commercial & Details</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1.5 md:col-span-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Standard Price *</label>
                <div className="relative">
                  <span className="absolute left-4 top-3 text-zinc-400 font-bold">$</span>
                  <input 
                    required type="number" step="0.01" name="price" value={formData.price} onChange={handleChange}
                    placeholder="0.00"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 pl-8 pr-4 text-sm font-bold focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Detailed Description</label>
                <textarea 
                  name="description" value={formData.description} onChange={handleChange}
                  placeholder="Indications, dosage guidelines, and essential information..."
                  rows={2}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-3 px-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all resize-none font-medium"
                />
              </div>
            </div>

            {/* Safety & Compliance Toggle */}
            <div className="flex items-center justify-between p-6 bg-accent/5 rounded-[2rem] border border-accent/10 mt-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-900">Prescription Requirement</h4>
                  <p className="text-xs text-zinc-500">Enable if this medicine requires a valid prescription to dispense.</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  name="prescription_required"
                  checked={formData.prescription_required}
                  onChange={(e) => setFormData(prev => ({ ...prev, prescription_required: e.target.checked }))}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
              </label>
            </div>

            {/* Trust Note */}
            <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5" />
              <p className="text-[11px] text-blue-700 leading-relaxed font-medium">
                <strong>Safety Protocol:</strong> All therapeutic records are audited for drug interaction safety. Ensure correct generic name identification for automated cross-referencing.
              </p>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-8 border-t border-zinc-100 flex gap-4 bg-zinc-50/50 justify-end">
          <button 
            type="button" onClick={onClose}
            className="px-8 py-3 rounded-2xl text-sm font-bold text-zinc-500 hover:bg-zinc-200 transition-all"
          >
            Discard
          </button>
          <button 
            onClick={handleSubmit} disabled={loading}
            className="px-10 py-3 bg-primary text-white rounded-2xl text-sm font-bold shadow-xl shadow-primary/20 hover:opacity-95 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Save Record
          </button>
        </div>
      </div>
    </div>
  );
}
