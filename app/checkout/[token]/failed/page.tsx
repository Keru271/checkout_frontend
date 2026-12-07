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
    <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center p-6">
      <div className="elo-rise elo-paper-stack max-w-md w-full">
        <div className="elo-paper-layer-2" />
        <div className="elo-paper-layer-1" />
        <div className="elo-paper-card bg-white rounded-3xl border border-black/10 shadow-lg overflow-hidden">
          <div
            className="p-7 text-white text-center space-y-3"
            style={{ background: 'var(--elo-rust)' }}
          >
            <div className="w-14 h-14 rounded-full bg-white/15 border border-white/25 text-white flex items-center justify-center mx-auto">
              <XCircle className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Payment Failed</h1>
          </div>

          <div className="p-7 text-center space-y-5">
            <p className="text-sm font-light text-[#2B2B2B]">{reason}</p>
            <p className="text-xs font-light text-[#2B2B2B]/70 border-t border-black/10 pt-4">
              No duplicate order was created. Your cart and shipping details are preserved.
            </p>

            <div className="flex flex-col gap-3 pt-1">
              <button
                type="button"
                onClick={() => router.push(`/checkout/${token}/payment`)}
                className="w-full py-3 rounded-full text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:opacity-95 transition-opacity"
                style={{ background: 'var(--elo-ember)' }}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry Payment</span>
              </button>
              <button
                type="button"
                onClick={() => router.push(`/checkout/${token}`)}
                className="w-full py-2.5 rounded-full border border-black/15 hover:border-black/40 bg-white text-black text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Checkout Summary</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
