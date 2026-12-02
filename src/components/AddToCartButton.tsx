"use client";

import { useCartStore } from "@/store/useCartStore";
import { ShoppingCart } from "lucide-react";

interface AddToCartButtonProps {
  product: {
    id: string;
    title: string;
    price: number;
    image_url: string;
  };
}

export default function AddToCartButton({ product }: AddToCartButtonProps) {
  // Subscribe only to the addItem action from our Zustand store
  const addItem = useCartStore((state) => state.addItem);

  return (
    <button
      onClick={() => addItem(product)}
      className="flex items-center gap-1.5 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-medium px-3 py-2 rounded-lg transition-colors cursor-pointer"
    >
      <ShoppingCart className="w-3.5 h-3.5" /> Add
    </button>
  );
}