"use client";

import { Heart } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleItem } from "@/store/slices/wishlistSlice";

interface Medicine {
  id: number;
  name: string;
  price: number;
  brand: string;
  image_url?: string;
  dosage_form?: string;
}

export default function WishlistToggle({ medicine }: { medicine: Medicine }) {
  const dispatch = useAppDispatch();
  const wishlistItems = useAppSelector((state) => state.wishlist.items);
  const isWishlisted = wishlistItems.some((item) => item.id === medicine.id);

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleItem({
      id: medicine.id,
      name: medicine.name,
      price: medicine.price,
      brand: medicine.brand,
      image_url: medicine.image_url,
      dosage_form: medicine.dosage_form
    }));
  };

  return (
    <button 
      onClick={handleToggle}
      className={`absolute top-3 right-3 p-2.5 rounded-full shadow-lg backdrop-blur-md transition-all active:scale-90 z-20 ${
        isWishlisted 
          ? "bg-red-500 text-white shadow-red-200" 
          : "bg-white/80 text-zinc-400 hover:text-red-500 border border-white/50"
      }`}
    >
      <Heart className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`} />
    </button>
  );
}
