"use client";

import { ShoppingCart, Plus, Minus } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addItem, updateQuantity, removeItem } from "@/store/slices/cartSlice";

interface Medicine {
  id: number;
  name: string;
  price: number;
  brand: string;
  image_url?: string;
  dosage_form?: string;
}

export default function AddToCartBtn({ medicine }: { medicine: Medicine }) {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((state) => state.cart.items);
  
  const itemInCart = cartItems.find((item) => item.id === medicine.id);

  const handleAddToCart = () => {
    dispatch(addItem({
      id: medicine.id,
      name: medicine.name,
      price: medicine.price,
      quantity: 1,
      brand: medicine.brand,
      image_url: medicine.image_url
    }));
  };

  const handleIncrement = () => {
    if (itemInCart) {
      dispatch(updateQuantity({ id: medicine.id, quantity: itemInCart.quantity + 1 }));
    }
  };

  const handleDecrement = () => {
    if (itemInCart) {
      if (itemInCart.quantity > 1) {
        dispatch(updateQuantity({ id: medicine.id, quantity: itemInCart.quantity - 1 }));
      } else {
        dispatch(removeItem(medicine.id));
      }
    }
  };

  return (
    <div className="w-full">
      {itemInCart ? (
        <div className="flex items-center justify-between bg-zinc-100 rounded-full p-1 border border-zinc-200 shadow-inner">
          <button 
            onClick={handleDecrement}
            className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-zinc-600 hover:text-medical-blue transition-all active:scale-90"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="font-bold text-zinc-900 text-sm">{itemInCart.quantity}</span>
          <button 
            onClick={handleIncrement}
            className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-zinc-600 hover:text-medical-blue transition-all active:scale-90"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          onClick={handleAddToCart}
          className="w-full bg-medical-blue hover:bg-medical-blue/90 text-white font-bold py-4 rounded-full flex items-center justify-center gap-3 transition-all shadow-lg shadow-medical-blue/20 active:scale-95"
        >
          <ShoppingCart className="w-5 h-5" /> Add to Cart
        </button>
      )}
    </div>
  );
}
