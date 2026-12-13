'use client';

import dynamic from 'next/dynamic';

export const ProductEditGuard=dynamic(()=>import('./product-photo-picker').then(module=>module.ProductEditGuard));
export const ProductPhotoPicker=dynamic(()=>import('./product-photo-picker').then(module=>module.ProductPhotoPicker));
export const CheckoutFields=dynamic(()=>import('./checkout-fields').then(module=>module.CheckoutFields));
