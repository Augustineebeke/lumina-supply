"use client";

import { useState } from "react";
import { useCartStore } from "@/store/useCartStore";
import { Minus, Plus, ShoppingBag, Check } from "lucide-react";

interface ProductPurchaseControlsProps {
  product: {
    id: string;
    title: string;
    price: number;
    image_url: string;
    stock: number;
  };
}

export default function ProductPurchaseControls({
  product,
}: ProductPurchaseControlsProps) {
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const isOutOfStock = product.stock <= 0;

  const handleDecrement = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    setQuantity((prev) => Math.min(product.stock, prev + 1));
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem(
      {
        id: product.id,
        title: product.title,
        price: product.price,
        image_url: product.image_url,
      },
      quantity
    );
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
        {/* Quantity Selector */}
        <div className="flex items-center justify-between sm:justify-start border border-slate-300 rounded-xl bg-white px-3 py-2.5">
          <button
            type="button"
            onClick={handleDecrement}
            disabled={quantity <= 1 || isOutOfStock}
            className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
            aria-label="Decrease quantity"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="w-12 text-center font-semibold text-slate-900 text-sm">
            {isOutOfStock ? 0 : quantity}
          </span>
          <button
            type="button"
            onClick={handleIncrement}
            disabled={quantity >= product.stock || isOutOfStock}
            className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
            aria-label="Increase quantity"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Primary Add to Cart CTA */}
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 text-white font-semibold py-3.5 px-6 rounded-xl transition-all shadow-lg shadow-indigo-600/20 cursor-pointer"
        >
          {isOutOfStock ? (
            "Out of Stock"
          ) : addedFeedback ? (
            <>
              <Check className="w-5 h-5" /> Added to Cart
            </>
          ) : (
            <>
              <ShoppingBag className="w-5 h-5" /> Add to Cart — $
              {(product.price * quantity).toFixed(2)}
            </>
          )}
        </button>
      </div>
    </div>
  );
}