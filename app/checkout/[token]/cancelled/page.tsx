'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Ban, ArrowLeft } from 'lucide-react';

export default function CheckoutCancelledPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const token = params?.token || '';

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-xs p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
          <Ban className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Checkout Cancelled</h1>
        <p className="text-sm text-slate-600">
          Your checkout session was cancelled and no payment was processed.
        </p>

        <div className="flex flex-col gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.push(`/checkout/${token}`)}
            className="w-full py-3 rounded-xl bg-slate-900 hover:bg-black text-[#00E5FF] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Resume Checkout</span>
          </button>
        </div>
      </div>
    </div>
  );
}
