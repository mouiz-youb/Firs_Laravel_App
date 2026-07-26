import React from 'react';
import { Head } from '@inertiajs/react';
import { ProductManager } from '@/components/ProductManager';

export default function ProductsIndexPage() {
  return (
    <>
      <Head title="Products Management" />
      <div className="py-6">
        <ProductManager />
      </div>
    </>
  );
}