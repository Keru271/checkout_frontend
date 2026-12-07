import { ShieldCheck, Lock, Layers } from 'lucide-react';

export default function CheckoutHomePage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200 shadow-sm p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-slate-900 text-[#00E5FF] flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">miordr Unified Checkout</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          This is the centralized, template-independent checkout application for miordr storefronts.
          To start a checkout session, add items to your cart on any miordr storefront and click{' '}
          <span className="font-semibold text-slate-900">Proceed to Checkout</span>.
        </p>
        <div className="grid grid-cols-2 gap-3 pt-2 text-left text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <ShieldCheck className="w-4 h-4 text-emerald-600 mb-1.5" />
            <p className="font-bold text-slate-900">Token-Secured</p>
            <p className="text-slate-500 mt-0.5">Time-limited, cryptographically signed sessions.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <Layers className="w-4 h-4 text-indigo-600 mb-1.5" />
            <p className="font-bold text-slate-900">Multi-Tenant</p>
            <p className="text-slate-500 mt-0.5">Isolated pricing, shipping & payment gateways.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
