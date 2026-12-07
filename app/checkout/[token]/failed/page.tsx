'use client';

import React from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { XCircle, RotateCcw, ArrowLeft } from 'lucide-react';

export default function CheckoutFailedPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = params?.token || '';
  const reason = searchParams.get('reason') || 'Your payment could not be completed.';

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-xs p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <XCircle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Payment Failed</h1>
        <p className="text-sm text-slate-600">{reason}</p>
        <p className="text-xs text-slate-400">
          No duplicate order was created. Your cart and shipping details are preserved.
        </p>

        <div className="flex flex-col gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.push(`/checkout/${token}/payment`)}
            className="w-full py-3 rounded-xl bg-slate-900 hover:bg-black text-[#00E5FF] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry Payment</span>
          </button>
          <button
            type="button"
            onClick={() => router.push(`/checkout/${token}`)}
            className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Checkout Summary</span>
          </button>
        </div>
      </div>
    </div>
  );
}
