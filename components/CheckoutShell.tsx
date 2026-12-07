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
    <div className="min-h-screen bg-[#FDFDFD] text-black flex flex-col">
      {/* Top Bar */}
      <header className="bg-[#FDFDFD]/95 backdrop-blur-md border-b border-black/10 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {store.logo ? (
              <img
                src={store.logo}
                alt={store.name}
                className="w-9 h-9 rounded-xl object-cover border border-black/10"
              />
            ) : (
              <div
                className="w-9 h-9 rounded-xl text-white flex items-center justify-center shadow-xs"
                style={{ background: 'var(--elo-ember)' }}
              >
                <Store className="w-4 h-4" />
              </div>
            )}
            <div>
              <span className="font-semibold text-black text-sm sm:text-base block leading-tight tracking-tight">
                {store.name}
              </span>
              <span className="text-[11px] font-light text-[#2B2B2B]">miordr Secure Checkout</span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#2B2B2B]">
            {step !== 'result' && (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-black/10 text-black font-medium">
                <Clock className="w-3.5 h-3.5 text-[#B8460F]" />
                <span>Expires in {minsLeft}m</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-black/10 text-black font-medium">
              <Lock className="w-3.5 h-3.5 text-[#B8460F]" />
              <span>256-bit SSL</span>
            </div>
          </div>
        </div>
      </header>

      {/* Stepper */}
      {step !== 'result' && (
        <div className="bg-[#FDFDFD] border-b border-black/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2.5 text-xs font-medium overflow-x-auto">
            <span
              className={`px-3.5 py-1 rounded-full border transition-colors whitespace-nowrap ${
                step === 'summary'
                  ? 'bg-[#B8460F] text-white border-[#B8460F] font-semibold'
                  : 'bg-white text-black border-black/15'
              }`}
            >
              1. Summary & Shipping
            </span>
            <span className="text-black/25">/</span>
            <span
              className={`px-3.5 py-1 rounded-full border transition-colors whitespace-nowrap ${
                step === 'payment'
                  ? 'bg-[#B8460F] text-white border-[#B8460F] font-semibold'
                  : 'bg-white text-[#2B2B2B]/65 border-black/10'
              }`}
            >
              2. Payment
            </span>
            <span className="text-black/25">/</span>
            <span className="px-3.5 py-1 rounded-full border border-black/10 bg-white text-[#2B2B2B]/50 whitespace-nowrap">
              3. Confirmation
            </span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className={`grid grid-cols-1 ${hideSidebar ? '' : 'lg:grid-cols-12'} gap-8 items-start`}>
          <div className={hideSidebar ? '' : 'lg:col-span-7 elo-rise'}>{children}</div>

          {!hideSidebar && (
            <aside className="lg:col-span-5 elo-rise" style={{ animationDelay: '120ms' }}>
              <div className="elo-paper-stack sticky top-24">
                <div className="elo-paper-layer-2" />
                <div className="elo-paper-layer-1" />
                <div
                  className="elo-paper-card rounded-3xl p-6 text-white shadow-xl space-y-5"
                  style={{ background: 'var(--elo-ember)' }}
                >
                  <div className="flex items-start justify-between gap-3 border-b border-white/20 pb-4">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/75">
                        Order Summary
                      </p>
                      <h2 className="text-xl font-semibold tracking-tight mt-0.5">
                        {items.reduce((s, i) => s + i.quantity, 0)}{' '}
                        {items.reduce((s, i) => s + i.quantity, 0) === 1 ? 'Item' : 'Items'}
                      </h2>
                    </div>
                    <span className="text-xl font-semibold tracking-tight">
                      {formatMoney(pricing.grand_total, currency)}
                    </span>
                  </div>

                  <div className="divide-y divide-white/15 max-h-72 overflow-y-auto pr-1">
                    {items.map((item, idx) => (
                      <div key={`${item.productId}-${idx}`} className="py-3 flex items-center gap-3">
                        <img
                          src={item.image || '/placeholder.png'}
                          alt={item.name}
                          className="w-14 h-14 rounded-xl object-cover border border-white/20 bg-white/10 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{item.name}</p>
                          <p className="text-xs font-light text-white/75">
                            Qty: {item.quantity} × {formatMoney(item.unitPrice, currency)}
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-white shrink-0">
                          {formatMoney(item.subtotal, currency)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-white/20 pt-4 space-y-2 text-sm font-light">
                    <div className="flex justify-between text-white/85">
                      <span>Subtotal</span>
                      <span>{formatMoney(pricing.subtotal, currency)}</span>
                    </div>
                    {pricing.discount_total > 0 && (
                      <div className="flex justify-between text-amber-200 font-medium">
                        <span>
                          Discount {session.applied_coupon ? `(${session.applied_coupon.code})` : ''}
                        </span>
                        <span>-{formatMoney(pricing.discount_total, currency)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-white/85">
                      <span>Shipping</span>
                      <span>
                        {pricing.shipping_total === 0
                          ? 'FREE'
                          : formatMoney(pricing.shipping_total, currency)}
                      </span>
                    </div>
                    <div className="flex justify-between text-white/85">
                      <span>Estimated Tax</span>
                      <span>{formatMoney(pricing.tax_total, currency)}</span>
                    </div>
                    {pricing.additional_charges > 0 && (
                      <div className="flex justify-between text-white/85">
                        <span>Additional Charges</span>
                        <span>{formatMoney(pricing.additional_charges, currency)}</span>
                      </div>
                    )}
                    <div className="border-t border-white/25 pt-3 flex justify-between text-base font-semibold text-white">
                      <span>Total Payable</span>
                      <span>{formatMoney(pricing.grand_total, currency)}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center gap-2 text-[11px] font-light text-white/75">
                    <ShieldCheck className="w-4 h-4 text-white shrink-0" />
                    <span>Protected by miordr multi-tenant checkout security.</span>
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}
