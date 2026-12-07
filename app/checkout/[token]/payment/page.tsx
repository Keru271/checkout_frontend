'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  checkoutApi,
  CheckoutSessionData,
  PaymentMethodOption,
  formatMoney,
} from '@/lib/checkout-api';
import { CheckoutShell } from '@/components/CheckoutShell';
import {
  CreditCard,
  Loader2,
  AlertTriangle,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export default function CheckoutPaymentPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const token = params?.token || '';

  const [session, setSession] = useState<CheckoutSessionData | null>(null);
  const [methods, setMethods] = useState<PaymentMethodOption[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sandbox gateway modal state
  const [sandboxAttempt, setSandboxAttempt] = useState<{
    attemptId: string;
    gateway: string;
    paymentMethod: string;
    providerOrderId?: string;
  } | null>(null);

  useEffect(() => {
    if (!token) return;
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const [sess, pm] = await Promise.all([
          checkoutApi.getSession(token),
          checkoutApi.getPaymentMethods(token),
        ]);
        if (!mounted) return;
        if (sess.status === 'COMPLETED' && sess.order_number) {
          router.replace(`/checkout/${token}/success?order=${encodeURIComponent(sess.order_number)}`);
          return;
        }
        setSession(sess);
        setMethods(pm.methods);
        const firstAvail = pm.methods.find((m) => m.available);
        if (firstAvail) setSelectedMethod(firstAvail.id);
      } catch (err: any) {
        if (mounted) setErrorMsg(err.message || 'Failed to load payment methods.');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [token, router]);

  const handlePayNow = async () => {
    if (!token || !selectedMethod) return;
    setProcessing(true);
    setErrorMsg(null);
    try {
      const idempotencyKey = `pay_${token.slice(0, 10)}_${selectedMethod}_${Date.now()}`;
      const attempt = await checkoutApi.createPaymentAttempt(token, {
        payment_method: selectedMethod,
        idempotency_key: idempotencyKey,
      });

      if (attempt.gateway === 'cod' && attempt.order_number) {
        router.push(`/checkout/${token}/success?order=${encodeURIComponent(attempt.order_number)}`);
        return;
      }

      // Open gateway confirmation (sandbox or live)
      setSandboxAttempt({
        attemptId: attempt.payment_attempt_id,
        gateway: attempt.gateway,
        paymentMethod: attempt.payment_method,
        providerOrderId: attempt.payment_details?.provider_order_id,
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to initiate payment.');
    } finally {
      setProcessing(false);
    }
  };

  const handleVerifyGateway = async (succeed: boolean) => {
    if (!token || !sandboxAttempt) return;
    setProcessing(true);
    setErrorMsg(null);
    try {
      const res = await checkoutApi.verifyPaymentAttempt(token, sandboxAttempt.attemptId, {
        simulated_success: succeed,
      });
      setSandboxAttempt(null);
      router.push(`/checkout/${token}/success?order=${encodeURIComponent(res.order_number)}`);
    } catch (err: any) {
      setSandboxAttempt(null);
      router.push(`/checkout/${token}/failed?reason=${encodeURIComponent(err.message || 'Payment failed')}`);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center">
        <div className="flex items-center gap-3 text-[#2B2B2B] text-sm font-medium">
          <Loader2 className="w-5 h-5 animate-spin text-[#B8460F]" />
          <span>Loading payment options...</span>
        </div>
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
            <AlertTriangle className="w-10 h-10 text-[#B8460F] mx-auto" />
            <h1 className="text-xl font-semibold text-black">Checkout Unavailable</h1>
            <p className="text-sm font-light text-[#2B2B2B]">
              {errorMsg || 'Session expired or invalid.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <CheckoutShell session={session} step="payment">
      <div className="space-y-6">
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <section className="bg-white rounded-3xl border border-black/10 shadow-xs p-6 space-y-4">
          <h2 className="text-base font-semibold text-black flex items-center gap-2 pb-3 border-b border-black/10">
            <CreditCard className="w-4 h-4 text-[#B8460F]" />
            <span>Select Payment Method</span>
          </h2>

          <div className="space-y-3">
            {methods.map((method) => (
              <label
                key={method.id}
                className={`block p-4 rounded-2xl border transition-all ${
                  !method.available
                    ? 'border-black/10 bg-slate-50 opacity-60 cursor-not-allowed'
                    : selectedMethod === method.id
                    ? 'border-[#B8460F] bg-[#B8460F]/5 ring-1 ring-[#B8460F] cursor-pointer'
                    : 'border-black/10 hover:border-black/25 cursor-pointer'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="payment_method"
                    disabled={!method.available}
                    checked={selectedMethod === method.id}
                    onChange={() => setSelectedMethod(method.id)}
                    className="mt-1 accent-[#B8460F]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">{method.label}</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {method.gateway}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{method.description}</p>
                    {!method.available && method.reason && (
                      <p className="text-xs text-rose-600 mt-1">{method.reason}</p>
                    )}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </section>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => router.push(`/checkout/${token}`)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white border border-black/15 hover:border-black/40 text-xs font-medium text-black transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Summary</span>
          </button>

          <button
            type="button"
            disabled={processing || !selectedMethod}
            onClick={handlePayNow}
            className="px-7 py-3.5 rounded-full text-white text-sm font-semibold shadow-md flex items-center gap-2 transition-all hover:opacity-95 disabled:opacity-60 cursor-pointer"
            style={{ background: 'var(--elo-ember)' }}
          >
            {processing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {selectedMethod === 'COD'
                    ? `Place Order (${formatMoney(session.pricing.grand_total, session.currency)})`
                    : `Pay ${formatMoney(session.pricing.grand_total, session.currency)}`}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Gateway Authorization Modal */}
      {sandboxAttempt && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="elo-paper-stack max-w-md w-full">
            <div className="elo-paper-layer-2" />
            <div className="elo-paper-layer-1" />
            <div className="elo-paper-card bg-white rounded-3xl border border-black/10 p-6 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-black/10 pb-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8460F]">
                    {sandboxAttempt.gateway} Secure Gateway
                  </p>
                  <h3 className="text-lg font-semibold text-black">Complete Payment</h3>
                </div>
                <span className="text-base font-semibold text-black">
                  {formatMoney(session.pricing.grand_total, session.currency)}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#FDFDFD] border border-black/10 text-xs space-y-1.5 text-[#2B2B2B]">
                <p>
                  <span className="font-semibold text-black">Method:</span>{' '}
                  {sandboxAttempt.paymentMethod}
                </p>
                <p>
                  <span className="font-semibold text-black">Provider Order:</span>{' '}
                  <code className="font-mono">{sandboxAttempt.providerOrderId}</code>
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => handleVerifyGateway(true)}
                  className="flex-1 py-3 px-5 rounded-full text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  style={{ background: 'var(--elo-ember)' }}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Authorize Payment</span>
                </button>
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => handleVerifyGateway(false)}
                  className="py-3 px-5 rounded-full border border-black/15 hover:border-black/40 bg-white text-black text-sm font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <XCircle className="w-4 h-4 text-rose-600" />
                  <span>Simulate Fail</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </CheckoutShell>
  );
}
