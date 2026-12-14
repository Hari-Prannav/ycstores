"use client";

import { useCart, type CartItem } from "@/components/CartProvider";

export function AddToCartButton({
  item,
  label = "Add to Bag",
  className = "",
}: {
  item: Omit<CartItem, "quantity">;
  label?: string;
  className?: string;
}) {
  const { addItem } = useCart();

  return (
    <button
      type="button"
      onClick={() => addItem(item, 1)}
      className={className}
    >
      {label}
    </button>
  );
}
