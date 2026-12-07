'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { checkoutApi, CheckoutSessionData, formatMoney } from '@/lib/checkout-api';
import { CheckoutShell } from '@/components/CheckoutShell';
import { CheckCircle2, Package, ArrowRight, Loader2 } from 'lucide-react';

export default function CheckoutSuccessPage() {
  const params = useParams<{ token: string }>();
  const searchParams = useSearchParams();
  const token = params?.token || '';
  const orderParam = searchParams.get('order') || '';

  const [session, setSession] = useState<CheckoutSessionData | null>(null);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    let mounted = true;
    async function load() {
      try {
        const sess = await checkoutApi.getSession(token);
        if (!mounted) return;
        setSession(sess);

        const targetOrder = orderParam || sess.order_number;
        if (targetOrder) {
          const ord = await checkoutApi.getOrder(targetOrder, sess.store.id).catch(() => null);
          if (mounted) setOrder(ord);
        }
      } catch {
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [token, orderParam]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#B8460F]" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center p-6">
        <div className="elo-paper-stack max-w-md w-full">
          <div className="elo-paper-layer-2" />
          <div className="elo-paper-layer-1" />
          <div className="elo-paper-card bg-white rounded-3xl border border-black/10 p-8 text-center space-y-4 shadow-sm">
            <CheckCircle2 className="w-12 h-12 text-[#B8460F] mx-auto" />
            <h1 className="text-xl font-semibold text-black">Order Confirmed</h1>
            {orderParam && (
              <p className="text-sm font-light text-[#2B2B2B]">
                Order Number: <strong className="font-mono font-semibold text-black">{orderParam}</strong>
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const orderNumber = order?.order_number || session.order_number || orderParam;
  const paymentStatus = order?.payment_status || 'PAID';
  const isCodPending = paymentStatus === 'PENDING';

  return (
    <CheckoutShell session={session} step="result" hideSidebar>
      <div className="max-w-2xl mx-auto elo-paper-stack">
        <div className="elo-paper-layer-2" />
        <div className="elo-paper-layer-1" />
        <div className="elo-paper-card bg-white rounded-3xl border border-black/10 shadow-lg overflow-hidden">
          <div
            className="p-8 text-white text-center space-y-3"
            style={{ background: 'var(--elo-tangerine)' }}
          >
            <div className="w-14 h-14 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Order Confirmed!</h1>
            <p className="text-sm font-light text-white/90 max-w-md mx-auto">
              {session.store.thankYouMessage ||
                'Thank you for your purchase. Your order has been confirmed.'}
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-[#FDFDFD] border border-black/10 text-sm">
              <div>
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#2B2B2B]/65 block">
                  Order Number
                </span>
                <span className="font-mono font-semibold text-black">{orderNumber}</span>
              </div>
              <div className="sm:border-l sm:border-black/10 sm:pl-4">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#2B2B2B]/65 block">
                  Payment Status
                </span>
                <span
                  className={`inline-block mt-0.5 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                    isCodPending
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {isCodPending ? 'Payable on Delivery (COD)' : 'Paid'}
                </span>
              </div>
              <div className="sm:border-l sm:border-black/10 sm:pl-4">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#2B2B2B]/65 block">
                  Total Amount
                </span>
                <span className="font-semibold text-black">
                  {formatMoney(session.pricing.grand_total, session.currency)}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-black flex items-center gap-2">
                <Package className="w-4 h-4 text-[#B8460F]" />
                <span>Items Ordered</span>
              </h2>
              <div className="divide-y divide-black/10 border border-black/10 rounded-2xl px-4">
                {session.items.map((item, idx) => (
                  <div key={idx} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium text-black">{item.name}</p>
                      <p className="text-xs font-light text-[#2B2B2B]">Qty: {item.quantity}</p>
                    </div>
                    <span className="font-semibold text-black">
                      {formatMoney(item.subtotal, session.currency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {session.shipping_address && (
              <div className="p-4 rounded-2xl bg-[#FDFDFD] border border-black/10 text-xs text-[#2B2B2B] space-y-1">
                <p className="font-semibold text-black uppercase tracking-wider text-[11px]">
                  Shipping Destination
                </p>
                <p className="font-medium text-black">{session.shipping_address.full_name}</p>
                <p className="font-light">
                  {session.shipping_address.address_line1}
                  {session.shipping_address.address_line2
                    ? `, ${session.shipping_address.address_line2}`
                    : ''}
                </p>
                <p className="font-light">
                  {session.shipping_address.city}, {session.shipping_address.state}{' '}
                  {session.shipping_address.postal_code}, {session.shipping_address.country}
                </p>
              </div>
            )}

            <div className="pt-2 flex justify-center">
              <a
                href={session.return_url || 'http://localhost:3001'}
                className="px-7 py-3 rounded-full text-white text-sm font-semibold inline-flex items-center gap-2 shadow-md hover:opacity-95 transition-opacity"
                style={{ background: 'var(--elo-ember)' }}
              >
                <span>Continue Shopping</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </CheckoutShell>
  );
}
