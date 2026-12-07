'use client';

import React from 'react';
import { Lock, ShieldCheck, Store, Clock } from 'lucide-react';
import { CheckoutSessionData, formatMoney } from '@/lib/checkout-api';

interface CheckoutShellProps {
  session: CheckoutSessionData;
  step: 'summary' | 'payment' | 'result';
  children: React.ReactNode;
  hideSidebar?: boolean;
}

export function CheckoutShell({ session, step, children, hideSidebar = false }: CheckoutShellProps) {
  const { store, items, pricing, currency } = session;

  const expiresDate = new Date(session.expires_at);
  const minsLeft = Math.max(0, Math.round((expiresDate.getTime() - Date.now()) / 60000));

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {store.logo ? (
              <img
                src={store.logo}
                alt={store.name}
                className="w-8 h-8 rounded-lg object-cover border border-slate-200"
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-[#00E5FF] flex items-center justify-center">
                <Store className="w-4 h-4" />
              </div>
            )}
            <div>
              <span className="font-bold text-slate-900 text-sm sm:text-base block leading-tight">
                {store.name}
              </span>
              <span className="text-[11px] text-slate-500">miordr Secure Checkout</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-500">
            {step !== 'result' && (
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                <Clock className="w-3.5 h-3.5" />
                <span>Expires in {minsLeft}m</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
              <Lock className="w-3.5 h-3.5" />
              <span>256-bit SSL</span>
            </div>
          </div>
        </div>
      </header>

      {/* Stepper */}
      {step !== 'result' && (
        <div className="bg-white border-b border-slate-200/80">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3 text-xs font-semibold">
            <span
              className={`px-2.5 py-1 rounded-full ${
                step === 'summary'
                  ? 'bg-slate-900 text-[#00E5FF]'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              1. Summary & Shipping
            </span>
            <span className="text-slate-300">/</span>
            <span
              className={`px-2.5 py-1 rounded-full ${
                step === 'payment'
                  ? 'bg-slate-900 text-[#00E5FF]'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              2. Payment
            </span>
            <span className="text-slate-300">/</span>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-400">
              3. Confirmation
            </span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className={`grid grid-cols-1 ${hideSidebar ? '' : 'lg:grid-cols-12'} gap-8`}>
          <div className={hideSidebar ? '' : 'lg:col-span-7'}>{children}</div>

          {!hideSidebar && (
            <aside className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sticky top-24 space-y-5">
                <h2 className="text-base font-bold text-slate-900">
                  Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
                </h2>

                <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
                  {items.map((item, idx) => (
                    <div key={`${item.productId}-${idx}`} className="py-3 flex items-center gap-3">
                      <img
                        src={item.image || '/placeholder.png'}
                        alt={item.name}
                        className="w-14 h-14 rounded-xl object-cover border border-slate-200 bg-slate-100 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{item.name}</p>
                        <p className="text-xs text-slate-500">
                          Qty: {item.quantity} × {formatMoney(item.unitPrice, currency)}
                        </p>
                      </div>
                      <p className="text-sm font-bold text-slate-900 shrink-0">
                        {formatMoney(item.subtotal, currency)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-200 pt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span>{formatMoney(pricing.subtotal, currency)}</span>
                  </div>
                  {pricing.discount_total > 0 && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>
                        Discount {session.applied_coupon ? `(${session.applied_coupon.code})` : ''}
                      </span>
                      <span>-{formatMoney(pricing.discount_total, currency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-600">
                    <span>Shipping</span>
                    <span>
                      {pricing.shipping_total === 0
                        ? 'FREE'
                        : formatMoney(pricing.shipping_total, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Estimated Tax</span>
                    <span>{formatMoney(pricing.tax_total, currency)}</span>
                  </div>
                  {pricing.additional_charges > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>Additional Charges</span>
                      <span>{formatMoney(pricing.additional_charges, currency)}</span>
                    </div>
                  )}
                  <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-bold text-slate-900">
                    <span>Total Payable</span>
                    <span>{formatMoney(pricing.grand_total, currency)}</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-2 text-[11px] text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Prices and taxes are verified in real-time by the miordr Checkout Engine.
                  </span>
                </div>
              </div>
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}
