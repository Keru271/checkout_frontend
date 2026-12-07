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
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-slate-900" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
          <h1 className="text-xl font-bold text-slate-900">Order Confirmed</h1>
          {orderParam && (
            <p className="text-sm text-slate-600">
              Order Number: <strong className="font-mono">{orderParam}</strong>
            </p>
          )}
        </div>
      </div>
    );
  }

  const orderNumber = order?.order_number || session.order_number || orderParam;
  const paymentStatus = order?.payment_status || 'PAID';
  const isCodPending = paymentStatus === 'PENDING';

  return (
    <CheckoutShell session={session} step="result" hideSidebar>
      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-xs p-8 space-y-6">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Order Confirmed!</h1>
          <p className="text-sm text-slate-600">
            {session.store.thankYouMessage ||
              'Thank you for your purchase. Your order has been confirmed.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Order Number
            </span>
            <span className="font-mono font-bold text-slate-900">{orderNumber}</span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Payment Status
            </span>
            <span
              className={`inline-block mt-0.5 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                isCodPending
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {isCodPending ? 'Payable on Delivery (COD)' : 'Paid'}
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Total Amount
            </span>
            <span className="font-bold text-slate-900">
              {formatMoney(session.pricing.grand_total, session.currency)}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Package className="w-4 h-4" />
            <span>Items Ordered</span>
          </h2>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl px-4">
            {session.items.map((item, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                </div>
                <span className="font-bold text-slate-900">
                  {formatMoney(item.subtotal, session.currency)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {session.shipping_address && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
            <p className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Shipping Destination
            </p>
            <p className="font-semibold text-slate-800">{session.shipping_address.full_name}</p>
            <p>
              {session.shipping_address.address_line1}
              {session.shipping_address.address_line2 ? `, ${session.shipping_address.address_line2}` : ''}
            </p>
            <p>
              {session.shipping_address.city}, {session.shipping_address.state}{' '}
              {session.shipping_address.postal_code}, {session.shipping_address.country}
            </p>
          </div>
        )}

        <div className="pt-2 flex justify-center">
          <a
            href={session.return_url || 'http://localhost:3001'}
            className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-black text-[#00E5FF] text-sm font-bold inline-flex items-center gap-2"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </CheckoutShell>
  );
}
