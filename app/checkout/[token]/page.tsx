'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  checkoutApi,
  CheckoutSessionData,
  CheckoutAddressPayload,
  formatMoney,
} from '@/lib/checkout-api';
import { CheckoutShell } from '@/components/CheckoutShell';
import {
  User,
  MapPin,
  Truck,
  Tag,
  ArrowRight,
  Loader2,
  AlertTriangle,
  X,
  CheckCircle2,
} from 'lucide-react';

export default function CheckoutSummaryPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const token = params?.token || '';

  const [session, setSession] = useState<CheckoutSessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  const [shipping, setShipping] = useState<CheckoutAddressPayload>({
    full_name: '',
    phone: '',
    email: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'India',
  });

  const [billingSame, setBillingSame] = useState(true);
  const [billing, setBilling] = useState<CheckoutAddressPayload>({
    full_name: '',
    phone: '',
    email: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'India',
  });

  const [couponInput, setCouponInput] = useState('');
  const [couponBusy, setCouponBusy] = useState(false);
  const [couponMsg, setCouponMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!token) return;
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const data = await checkoutApi.getSession(token);
        if (!mounted) return;
        if (data.status === 'COMPLETED' && data.order_number) {
          router.replace(`/checkout/${token}/success?order=${encodeURIComponent(data.order_number)}`);
          return;
        }
        setSession(data);
        setCustomerName(data.customer.name || '');
        setCustomerEmail(data.customer.email || '');
        setCustomerPhone(data.customer.phone || '');
        if (data.shipping_address) {
          setShipping(data.shipping_address);
        }
        if (data.billing_address) {
          setBilling(data.billing_address);
        }
      } catch (err: any) {
        if (mounted) setErrorMsg(err.message || 'Unable to load checkout session.');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [token, router]);

  const handleSelectShipping = async (shippingMethodId: string) => {
    if (!token) return;
    setErrorMsg(null);
    try {
      const updated = await checkoutApi.selectShipping(token, shippingMethodId);
      setSession(updated);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to select shipping method.');
    }
  };

  const handleApplyCoupon = async () => {
    if (!token || !couponInput.trim()) return;
    setCouponBusy(true);
    setCouponMsg(null);
    try {
      const updated = await checkoutApi.applyCoupon(token, couponInput.trim());
      setSession(updated);
      setCouponMsg({ type: 'ok', text: `Coupon ${couponInput.trim().toUpperCase()} applied!` });
      setCouponInput('');
    } catch (err: any) {
      setCouponMsg({ type: 'err', text: err.message || 'Invalid coupon code.' });
    } finally {
      setCouponBusy(false);
    }
  };

  const handleRemoveCoupon = async (code: string) => {
    if (!token) return;
    setCouponBusy(true);
    setCouponMsg(null);
    try {
      const updated = await checkoutApi.removeCoupon(token, code);
      setSession(updated);
    } catch (err: any) {
      setCouponMsg({ type: 'err', text: err.message || 'Failed to remove coupon.' });
    } finally {
      setCouponBusy(false);
    }
  };

  const handleContinueToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !session) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await checkoutApi.updateCustomer(token, {
        name: customerName.trim() || shipping.full_name.trim(),
        email: customerEmail.trim(),
        phone: customerPhone.trim() || shipping.phone.trim(),
      });

      const updated = await checkoutApi.updateAddress(token, {
        shipping_address: {
          ...shipping,
          full_name: shipping.full_name.trim() || customerName.trim(),
          phone: shipping.phone.trim() || customerPhone.trim(),
          email: customerEmail.trim(),
        },
        billing_same_as_shipping: billingSame,
        billing_address: billingSame ? undefined : billing,
      });

      setSession(updated);
      router.push(`/checkout/${token}/payment`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Please check your customer and shipping details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center">
        <div className="flex items-center gap-3 text-[#2B2B2B] text-sm font-medium">
          <Loader2 className="w-5 h-5 animate-spin text-[#B8460F]" />
          <span>Loading your checkout session...</span>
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
              {errorMsg || 'This checkout session is invalid or expired.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <CheckoutShell session={session} step="summary">
      <form onSubmit={handleContinueToPayment} className="space-y-6">
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Customer Info */}
        <section className="bg-white rounded-3xl border border-black/10 shadow-xs p-6 space-y-4">
          <h2 className="text-base font-semibold text-black flex items-center gap-2 pb-3 border-b border-black/10">
            <User className="w-4 h-4 text-[#B8460F]" />
            <span>Contact Information</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (!shipping.full_name) {
                    setShipping((prev) => ({ ...prev, full_name: e.target.value }));
                  }
                }}
                placeholder="John Doe"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="john@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Phone Number {session.settings.require_phone ? '*' : '(Optional)'}
              </label>
              <input
                type="tel"
                required={session.settings.require_phone}
                value={customerPhone}
                onChange={(e) => {
                  setCustomerPhone(e.target.value);
                  if (!shipping.phone) {
                    setShipping((prev) => ({ ...prev, phone: e.target.value }));
                  }
                }}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/20"
              />
            </div>
          </div>
        </section>

        {/* Shipping Address */}
        <section className="bg-white rounded-3xl border border-black/10 shadow-xs p-6 space-y-4">
          <h2 className="text-base font-semibold text-black flex items-center gap-2 pb-3 border-b border-black/10">
            <MapPin className="w-4 h-4 text-[#B8460F]" />
            <span>Shipping Address</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Recipient Name *</label>
              <input
                type="text"
                required
                value={shipping.full_name}
                onChange={(e) => setShipping({ ...shipping, full_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Delivery Phone *</label>
              <input
                type="tel"
                required
                value={shipping.phone}
                onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Address Line 1 *</label>
              <input
                type="text"
                required
                value={shipping.address_line1}
                onChange={(e) => setShipping({ ...shipping, address_line1: e.target.value })}
                placeholder="House / Flat No., Street Name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Address Line 2 (Optional)
              </label>
              <input
                type="text"
                value={shipping.address_line2 || ''}
                onChange={(e) => setShipping({ ...shipping, address_line2: e.target.value })}
                placeholder="Apartment, Landmark, Floor"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City *</label>
              <input
                type="text"
                required
                value={shipping.city}
                onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">State / Province *</label>
              <input
                type="text"
                required
                value={shipping.state}
                onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Postal / ZIP Code *</label>
              <input
                type="text"
                required
                value={shipping.postal_code}
                onChange={(e) => setShipping({ ...shipping, postal_code: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Country *</label>
              <input
                type="text"
                required
                value={shipping.country}
                onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 pt-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={billingSame}
              onChange={(e) => setBillingSame(e.target.checked)}
              className="rounded border-slate-300 text-slate-900"
            />
            <span>Billing address is the same as shipping address</span>
          </label>

          {!billingSame && (
            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <h3 className="sm:col-span-2 text-sm font-bold text-slate-900">Billing Address</h3>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={billing.full_name}
                  onChange={(e) => setBilling({ ...billing, full_name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone *</label>
                <input
                  type="tel"
                  required
                  value={billing.phone}
                  onChange={(e) => setBilling({ ...billing, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Address Line 1 *</label>
                <input
                  type="text"
                  required
                  value={billing.address_line1}
                  onChange={(e) => setBilling({ ...billing, address_line1: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={billing.city}
                  onChange={(e) => setBilling({ ...billing, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Postal Code *</label>
                <input
                  type="text"
                  required
                  value={billing.postal_code}
                  onChange={(e) => setBilling({ ...billing, postal_code: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
          )}
        </section>

        {/* Shipping Method */}
        {session.shipping_methods.length > 0 && (
          <section className="bg-white rounded-3xl border border-black/10 shadow-xs p-6 space-y-3">
            <h2 className="text-base font-semibold text-black flex items-center gap-2 pb-3 border-b border-black/10">
              <Truck className="w-4 h-4 text-[#B8460F]" />
              <span>Delivery Method</span>
            </h2>
            <div className="space-y-2.5">
              {session.shipping_methods.map((method) => (
                <label
                  key={method.id}
                  className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                    method.is_selected
                      ? 'border-[#B8460F] bg-[#B8460F]/5 ring-1 ring-[#B8460F]'
                      : 'border-black/10 hover:border-black/25'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shipping_method"
                      checked={method.is_selected}
                      onChange={() => handleSelectShipping(method.id)}
                      className="accent-[#B8460F]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{method.name}</p>
                      {method.estimated_delivery && (
                        <p className="text-xs text-slate-500">{method.estimated_delivery}</p>
                      )}
                    </div>
                  </div>
                  <span className="text-sm font-bold text-slate-900">
                    {method.amount === 0 ? 'FREE' : formatMoney(method.amount, session.currency)}
                  </span>
                </label>
              ))}
            </div>
          </section>
        )}

        {/* Coupons */}
        {session.settings.allow_coupons && (
          <section className="bg-white rounded-3xl border border-black/10 shadow-xs p-6 space-y-3">
            <h2 className="text-base font-semibold text-black flex items-center gap-2 pb-3 border-b border-black/10">
              <Tag className="w-4 h-4 text-[#B8460F]" />
              <span>Promo / Coupon Code</span>
            </h2>

            {session.applied_coupon ? (
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="flex items-center gap-2 text-emerald-800 text-sm font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    Applied: <code className="font-mono">{session.applied_coupon.code}</code> (-
                    {formatMoney(session.applied_coupon.discount_amount, session.currency)})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveCoupon(session.applied_coupon!.code)}
                  disabled={couponBusy}
                  className="text-xs font-bold text-rose-600 hover:text-rose-800 flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter coupon code"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={couponBusy || !couponInput.trim()}
                  className="px-6 py-2.5 rounded-full bg-white border border-black/15 hover:border-black/40 text-black text-xs font-semibold disabled:opacity-50 cursor-pointer transition-colors"
                >
                  {couponBusy ? 'Applying...' : 'Apply'}
                </button>
              </div>
            )}

            {couponMsg && (
              <p
                className={`text-xs font-medium ${
                  couponMsg.type === 'ok' ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {couponMsg.text}
              </p>
            )}
          </section>
        )}

        <div className="flex items-center justify-between pt-2">
          {session.return_url ? (
            <a
              href={session.return_url}
              className="px-5 py-2.5 rounded-full bg-white border border-black/15 hover:border-black/40 text-xs font-medium text-black transition-colors"
            >
              ← Return to Storefront
            </a>
          ) : (
            <span />
          )}

          <button
            type="submit"
            disabled={submitting}
            className="px-7 py-3.5 rounded-full text-white text-sm font-semibold shadow-md flex items-center gap-2 transition-all hover:opacity-95 disabled:opacity-60 cursor-pointer"
            style={{ background: 'var(--elo-ember)' }}
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Continue to Payment</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </CheckoutShell>
  );
}
