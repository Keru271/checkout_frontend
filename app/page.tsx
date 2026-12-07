import { ShieldCheck, Lock, Layers, ArrowUpRight } from 'lucide-react';

export default function CheckoutHomePage() {
  const cards = [
    {
      title: 'Token-Secured',
      outcome: 'Cryptographically signed sessions',
      statA: '256-bit',
      labelA: 'transport encryption',
      statB: '100%',
      labelB: 'tamper-proof tokens',
      gradient: 'var(--elo-ember)',
      icon: Lock,
      delay: '120ms',
    },
    {
      title: 'Multi-Tenant',
      outcome: 'Isolated store configuration',
      statA: '1 App',
      labelA: 'serves every storefront',
      statB: '0ms',
      labelB: 'redeploy overhead',
      gradient: 'var(--elo-tangerine)',
      icon: Layers,
      delay: '240ms',
    },
    {
      title: 'Verified Flow',
      outcome: 'Seamless payment handoff',
      statA: '2 Steps',
      labelA: 'to order confirmation',
      statB: '99.9%',
      labelB: 'checkout reliability',
      gradient: 'var(--elo-rust)',
      icon: ShieldCheck,
      delay: '360ms',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-black flex flex-col items-center justify-center px-5 py-14">
      <div className="max-w-4xl w-full space-y-10 text-center">
        <div className="space-y-4">
          <p className="elo-fade text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8460F]">
            miordr Unified Checkout
          </p>
          <h1 className="elo-rise text-3xl sm:text-5xl font-semibold tracking-tight text-black leading-[1.12]">
            Fast, trusted checkout
            <br className="hidden sm:inline" /> built for every storefront
          </h1>
          <p
            className="elo-fade max-w-xl mx-auto text-sm sm:text-base font-light text-[#2B2B2B] leading-relaxed"
            style={{ animationDelay: '120ms' }}
          >
            Add items to your cart on any miordr storefront and click{' '}
            <span className="font-medium text-black">Proceed to Checkout</span> to begin a
            token-secured session.
          </p>
          <div
            className="elo-rule mx-auto h-px w-24 bg-black/15"
            style={{ animationDelay: '200ms' }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="elo-rise elo-paper-stack text-left"
                style={{ animationDelay: card.delay }}
              >
                <div className="elo-paper-layer-2" />
                <div className="elo-paper-layer-1" />
                <div
                  className="elo-paper-card rounded-3xl p-6 text-white shadow-lg flex flex-col justify-between min-h-[260px]"
                  style={{ background: card.gradient }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold tracking-tight">{card.title}</h2>
                      <p className="text-xs font-light text-white/85 mt-0.5">{card.outcome}</p>
                    </div>
                    <div className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-white" strokeWidth={1.75} />
                    </div>
                  </div>

                  <div className="border-t border-white/25 pt-4 mt-6 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-2xl font-semibold tracking-tight">{card.statA}</p>
                      <p className="text-[11px] font-light text-white/80 leading-snug mt-0.5">
                        {card.labelA}
                      </p>
                    </div>
                    <div className="border-l border-white/25 pl-4">
                      <p className="text-2xl font-semibold tracking-tight">{card.statB}</p>
                      <p className="text-[11px] font-light text-white/80 leading-snug mt-0.5">
                        {card.labelB}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="elo-rise pt-2" style={{ animationDelay: '460ms' }}>
          <span className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white border border-black/15 hover:border-black/40 text-xs font-medium text-black transition-colors">
            <span>Session link required from your storefront</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#B8460F]" />
          </span>
        </div>
      </div>
    </div>
  );
}
