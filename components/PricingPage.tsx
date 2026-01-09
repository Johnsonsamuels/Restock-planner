import React from 'react';

interface PricingPageProps {
  onGetStarted: () => void;
}

const PricingPage: React.FC<PricingPageProps> = ({ onGetStarted }) => {
  const plans = [
    {
      name: 'Starter',
      price: '£49',
      description: 'Best for: Small inventory stores',
      features: [
        'Up to 300 active SKUs',
        '1 full restock report / week',
        'Daily stockout alerts',
        'Order Now + Stockout Soon sections',
        'CSV export',
        '1 store / 1 location'
      ],
      highlight: false,
      overage: '+£10 per extra 200 SKUs'
    },
    {
      name: 'Growth',
      price: '£89',
      description: 'Best for: Growing catalogs',
      features: [
        'Up to 1,000 active SKUs',
        '3 full restock reports / week',
        'Daily stockout alerts',
        'Everything in Starter',
        'Slow movers / overstock section',
        'Purchase order / supplier email drafts'
      ],
      highlight: true,
      overage: '+£15 per extra 500 SKUs'
    },
    {
      name: 'Pro',
      price: '£159',
      description: 'Best for: High-volume operators',
      features: [
        'Up to 3,000 active SKUs',
        'Daily full restock reports',
        'Daily stockout alerts',
        'Everything in Growth',
        'SKU-level lead time overrides',
        'Priority rules + scheduled emails'
      ],
      highlight: false,
      overage: '+£25 per extra 1,000 SKUs'
    }
  ];

  const faqs = [
    { q: 'Do you connect to Shopify directly?', a: 'Yes. We read your inventory levels and sales history via the Shopify API.' },
    { q: 'Is this forecasting?', a: 'No. We use deterministic formulas based on your actual sales velocity and lead times.' },
    { q: 'Can I cancel anytime?', a: 'Yes. Billing is monthly and you can cancel instantly from your dashboard.' },
    { q: 'Does this work for dropshipping?', a: 'No. RestockPlanner is designed for merchants who hold their own inventory.' },
    { q: 'Can I change plans later?', a: 'Absolutely. You can upgrade or downgrade at any time.' }
  ];

  return (
    <div className="min-h-screen bg-white font-urbanist animate-in fade-in duration-500 pb-20">
      
      {/* 1. Pricing Header */}
      <header className="pt-20 pb-16 px-6 text-center max-w-4xl mx-auto">
        <h1 className="text-5xl md:text-6xl font-notch font-black uppercase tracking-tight mb-6">
          Simple pricing based on the <br/> size of your <span className="text-neon bg-black px-4 leading-relaxed inline-block transform -rotate-1">inventory</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-8">
          All plans include stockout alerts and clear reorder recommendations.
        </p>
        
        {/* Toggle Visual (Static for MVP) */}
        <div className="inline-flex items-center gap-4 bg-gray-100 p-1.5 rounded-full">
           <span className="bg-white px-6 py-2 rounded-full text-xs font-black uppercase shadow-sm">Monthly</span>
           <span className="px-6 py-2 text-xs font-black uppercase text-gray-400">Annual (Coming Soon)</span>
        </div>
      </header>

      {/* 2. Pricing Tiers */}
      <section className="px-6 max-w-7xl mx-auto mb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {plans.map((plan) => (
            <div 
              key={plan.name}
              className={`relative p-8 rounded-30 border transition-all duration-300 ${
                plan.highlight 
                  ? 'bg-black text-white border-black shadow-2xl scale-105 z-10' 
                  : 'bg-white text-black border-gray-200 hover:border-gray-300'
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-neon text-black px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">
                  Most Popular
                </div>
              )}
              
              <div className="mb-8">
                <h3 className={`text-2xl font-notch font-black uppercase mb-2 ${plan.highlight ? 'text-neon' : 'text-black'}`}>
                  {plan.name}
                </h3>
                <p className={`text-xs uppercase font-bold tracking-wider mb-6 ${plan.highlight ? 'text-gray-400' : 'text-gray-400'}`}>
                  {plan.description}
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-notch font-black tracking-tight">{plan.price}</span>
                  <span className={`text-sm ${plan.highlight ? 'text-gray-400' : 'text-gray-500'}`}>/ month</span>
                </div>
              </div>

              <ul className="space-y-4 mb-10">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm font-medium">
                    <span className={`mt-1 font-bold ${plan.highlight ? 'text-neon' : 'text-black'}`}>✓</span>
                    <span className={plan.highlight ? 'text-gray-200' : 'text-gray-600'}>{feature}</span>
                  </li>
                ))}
              </ul>

              <button 
                onClick={onGetStarted}
                className={`w-full py-5 rounded-full font-notch font-black uppercase text-sm tracking-wider transition-all hover:scale-[1.02] active:scale-95 ${
                  plan.highlight 
                    ? 'bg-neon text-black hover:bg-white' 
                    : 'bg-black text-white hover:bg-gray-800'
                }`}
              >
                Start Free Report
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Trial Explanation */}
      <section className="px-6 max-w-3xl mx-auto text-center mb-24">
        <div className="bg-neon/10 border border-neon/20 rounded-30 p-10">
          <h3 className="text-2xl font-notch font-black uppercase mb-4">Try it free with one full restock report.</h3>
          <p className="text-gray-600 font-medium mb-0">
             No credit card required. Upgrade only if it’s useful.
          </p>
        </div>
      </section>

      {/* 4. Overages & Limits */}
      <section className="px-6 max-w-5xl mx-auto mb-24">
        <div className="bg-gray-50 rounded-30 p-10 lg:p-14 border border-gray-100">
          <div className="flex flex-col md:flex-row gap-12">
            <div className="flex-1">
              <h3 className="text-2xl font-notch font-black uppercase mb-4">Transparent Overages</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                If you exceed your SKU limit, we’ll let you know before applying overages or upgrading your plan.
                No surprises. No silent charges.
              </p>
            </div>
            <div className="flex-1 bg-white rounded-20 p-6 border border-gray-200 shadow-sm">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="pb-3 text-xs font-black uppercase text-gray-400">Plan</th>
                    <th className="pb-3 text-xs font-black uppercase text-gray-400">Overage Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {plans.map(p => (
                    <tr key={p.name}>
                      <td className="py-3 font-bold">{p.name}</td>
                      <td className="py-3 text-gray-600">{p.overage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Active SKU Definition */}
      <section className="px-6 max-w-3xl mx-auto mb-24 text-center">
        <div className="inline-block p-8 rounded-30 border border-dashed border-gray-300 bg-white">
          <h4 className="text-sm font-black font-notch uppercase mb-2">What counts as an active SKU?</h4>
          <p className="text-gray-600 text-sm">
            An active SKU is any product variant with stock on hand or sales activity in the last 30 days.
          </p>
        </div>
      </section>

      {/* 6. What's Included */}
      <section className="px-6 max-w-6xl mx-auto mb-24">
        <h3 className="text-2xl font-notch font-black uppercase mb-10 text-center">Included in all plans</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
           {[
             'Deterministic Calculations', 
             'AI Summaries', 
             'Weekly Reports', 
             'Stockout Alerts',
             'CSV Exports',
             'Email Delivery',
             'Read-Only Access',
             'Priority Support'
           ].map((item) => (
             <div key={item} className="bg-gray-50 p-6 rounded-20 text-center border border-gray-100">
               <span className="font-bold text-sm">{item}</span>
             </div>
           ))}
        </div>
      </section>

      {/* 7. FAQ */}
      <section className="px-6 max-w-3xl mx-auto mb-24">
         <h3 className="text-3xl font-notch font-black uppercase mb-10 text-center">Common Questions</h3>
         <div className="space-y-4">
            {faqs.map((item, i) => (
              <div key={i} className="bg-white border border-gray-200 p-6 rounded-20 hover:border-black transition-colors">
                 <h4 className="font-bold text-lg mb-2">{item.q}</h4>
                 <p className="text-gray-500 text-sm leading-relaxed">{item.a}</p>
              </div>
            ))}
         </div>
      </section>

      {/* 8. Final CTA */}
      <section className="px-6 py-24 bg-black text-white text-center rounded-t-[50px] md:rounded-t-[80px]">
         <h2 className="text-4xl md:text-5xl font-notch font-black uppercase mb-8 leading-tight tracking-tight">
           See what you should <br/> reorder this week
         </h2>
         <button 
           onClick={onGetStarted}
           className="bg-neon text-black px-12 py-6 rounded-full font-notch font-black text-xl uppercase shadow-2xl hover:scale-105 active:scale-95 transition-all shadow-neon/20 mb-6"
         >
           Get a free restock report
         </button>
         <p className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Takes 2 minutes • No credit card</p>
      </section>

    </div>
  );
};

export default PricingPage;