import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface WishlistItem {
  id: number;
  name: string;
  price: number;
  brand: string;
  image_url?: string;
  dosage_form?: string;
}

interface WishlistState {
  items: WishlistItem[];
}

const getInitialState = (): WishlistState => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('wishlist');
    if (saved) {
      try {
        return { items: JSON.parse(saved) };
      } catch (e) {
        return { items: [] };
      }
    }
  }
  return { items: [] };
};

const initialState: WishlistState = getInitialState();

export const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleItem: (state, action: PayloadAction<WishlistItem>) => {
      const index = state.items.findIndex(item => item.id === action.payload.id);
      if (index >= 0) {
        state.items.splice(index, 1);
      } else {
        state.items.push(action.payload);
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('wishlist', JSON.stringify(state.items));
      }
    },
    removeItem: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
      if (typeof window !== 'undefined') {
        localStorage.setItem('wishlist', JSON.stringify(state.items));
      }
    },
  },
});

export const { toggleItem, removeItem } = wishlistSlice.actions;

export default wishlistSlice.reducer;
