'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Ban, ArrowLeft } from 'lucide-react';

export default function CheckoutCancelledPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const token = params?.token || '';

  return (
    <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center p-6">
      <div className="elo-rise elo-paper-stack max-w-md w-full">
        <div className="elo-paper-layer-2" />
        <div className="elo-paper-layer-1" />
        <div className="elo-paper-card bg-white rounded-3xl border border-black/10 shadow-lg p-8 text-center space-y-5">
          <div
            className="w-14 h-14 rounded-full text-white flex items-center justify-center mx-auto shadow-sm"
            style={{ background: 'var(--elo-ember)' }}
          >
            <Ban className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-semibold text-black tracking-tight">Checkout Cancelled</h1>
          <p className="text-sm font-light text-[#2B2B2B]">
            Your checkout session was cancelled and no payment was processed.
          </p>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => router.push(`/checkout/${token}`)}
              className="w-full py-3 rounded-full text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:opacity-95 transition-opacity"
              style={{ background: 'var(--elo-ember)' }}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Resume Checkout</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
