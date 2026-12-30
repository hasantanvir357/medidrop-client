'use client';

import React, { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '@/components/CartContext';
import { Button } from '@/components/ui/button';

interface AddToCartButtonProps {
  medicine: {
    _id: string;
    name: string;
    price: number;
    stripPrice?: number;
    unitsPerStrip?: number;
    stock: number;
  };
  buyMode?: 'quantity' | 'strip';
}

export default function AddToCartButton({ medicine, buyMode = 'quantity' }: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);

  const unitsPerStrip = Math.max(1, medicine.unitsPerStrip || 10);
  const unitPrice =
    buyMode === 'strip'
      ? medicine.stripPrice && medicine.stripPrice > 0
        ? medicine.stripPrice
        : medicine.price * unitsPerStrip
      : medicine.price;

  const handleAdd = () => {
    if (medicine.stock <= 0) {
      toast.error('স্টক শেষ হয়ে গেছে');
      return;
    }
    setAdding(true);
    addItem({
      medicineId: medicine._id,
      name: medicine.name,
      buyMode,
      quantity: 1,
      unitPrice,
      unitsPerStrip,
      stock: medicine.stock,
    });
    toast.success(`${medicine.name} কার্টে যোগ হয়েছে`);
    setAdding(false);
  };

  return (
    <Button
      type="button"
      size="sm"
      disabled={adding || medicine.stock <= 0}
      onClick={handleAdd}
      className="gap-1.5 bg-sky-600 text-white hover:bg-sky-700"
    >
      <ShoppingCart className="h-4 w-4" />
      <span>{medicine.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}</span>
    </Button>
  );
}
