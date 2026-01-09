import React from 'react';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
  onViewPricing: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, onLogin, onViewPricing }) => {
  return (
    <div className="min-h-screen bg-white text-black font-urbanist selection:bg-neon selection:text-black animate-in fade-in duration-700">
      {/* Simple Nav */}
      <nav className="flex justify-between items-center px-6 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo(0, 0)}>
          <div className="w-6 h-6 bg-neon rotate-45 flex items-center justify-center">
             <div className="w-3 h-3 bg-black -rotate-45" />
          </div>
          <span className="font-notch font-black text-lg uppercase tracking-tighter">RestockPlanner</span>
        </div>
        <button onClick={onLogin} className="text-sm font-bold hover:text-gray-600 transition-colors">Log In</button>
      </nav>

      {/* 1. Hero Section */}
      <section className="pt-20 pb-32 px-6 max-w-7xl mx-auto text-center">
        <h1 className="text-6xl md:text-8xl font-notch font-black uppercase leading-[0.85] tracking-tighter mb-8">
          Know what to reorder <br className="hidden md:block" />
          <span className="bg-black text-white px-4 inline-block transform -rotate-1">before you stock out.</span>
        </h1>
        <p className="text-xl md:text-2xl text-gray-500 max-w-2xl mx-auto mb-12 leading-relaxed font-medium">
          AI-powered restock planning for Shopify stores that hold their own inventory.
        </p>
        
        <div className="flex flex-col items-center gap-4">
          <button 
            onClick={onGetStarted}
            className="bg-neon text-black px-12 py-6 rounded-full font-notch font-black text-xl uppercase shadow-2xl hover:scale-105 active:scale-95 transition-all shadow-neon/30 tracking-tight"
          >
            Get a free restock report
          </button>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">No credit card • Takes 2 minutes</p>
        </div>

        {/* Visual Mock */}
        <div className="mt-24 mx-auto max-w-4xl bg-white rounded-30 border border-gray-200 shadow-2xl overflow-hidden p-2 transform rotate-1 hover:rotate-0 transition-transform duration-500">
           <div className="bg-gray-50 rounded-[24px] overflow-hidden border border-gray-100">
             <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-200 bg-white">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
             </div>
             <div className="p-6 md:p-10 text-left bg-white">
                <div className="flex items-center justify-between mb-8">
                   <h3 className="text-2xl font-notch font-black uppercase">Order Now</h3>
                   <span className="bg-neon text-black px-3 py-1 rounded-full text-xs font-bold">3 Urgent SKUs</span>
                </div>
                {/* Mock Table Rows */}
                <div className="space-y-3">
                   {[
                     { name: 'Midnight Ceramic Mug', stock: 15, cover: 8, qty: 250 },
                     { name: 'Leather Notebook - Tan', stock: 80, cover: 10, qty: 100 },
                     { name: 'Classic Crew Sock', stock: 42, cover: 12, qty: 500 },
                   ].map((row, i) => (
                     <div key={i} className="flex items-center justify-between bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:border-black transition-colors cursor-default">
                        <div>
                          <p className="font-black font-notch uppercase text-sm mb-1">{row.name}</p>
                          <div className="flex items-center gap-2">
                             <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                             <p className="text-xs text-red-500 font-bold uppercase">{row.cover} days cover</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Order Qty</p>
                          <p className="text-xl font-black font-notch text-black">{row.qty}</p>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
           </div>
        </div>
      </section>

      {/* 2. Who This Is For */}
      <section className="py-24 bg-gray-50 px-6">
        <div className="max-w-5xl mx-auto">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* For */}
              <div className="bg-white p-10 rounded-30 shadow-sm border border-gray-100 h-full">
                 <div className="flex items-center gap-3 mb-8">
                    <div className="w-8 h-8 rounded-full bg-neon flex items-center justify-center text-black font-bold text-sm">✓</div>
                    <h3 className="font-notch font-black text-2xl uppercase">This is for</h3>
                 </div>
                 <ul className="space-y-6">
                    {['Shopify stores holding stock', '50–3,000 active SKUs', 'One warehouse or location', 'Owners who reorder manually'].map(item => (
                      <li key={item} className="flex gap-4 items-start text-gray-900 font-bold text-lg">
                        <span className="text-neon text-xl font-black leading-none mt-1">•</span> {item}
                      </li>
                    ))}
                 </ul>
              </div>

              {/* Not For */}
              <div className="bg-white p-10 rounded-30 shadow-sm border border-gray-100 opacity-60 hover:opacity-100 transition-opacity h-full">
                 <div className="flex items-center gap-3 mb-8">
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold text-sm">✕</div>
                    <h3 className="font-notch font-black text-2xl uppercase text-gray-500">This is NOT for</h3>
                 </div>
                 <ul className="space-y-6">
                    {['Dropshipping or POD', 'Marketplaces without inventory', 'Multi-warehouse enterprises'].map(item => (
                      <li key={item} className="flex gap-4 items-start text-gray-400 font-medium text-lg">
                         <span className="text-gray-300 text-xl font-black leading-none mt-1">•</span> {item}
                      </li>
                    ))}
                 </ul>
              </div>
           </div>
        </div>
      </section>

      {/* 3. The Problem */}
      <section className="py-24 px-6 max-w-5xl mx-auto text-center">
         <h2 className="text-4xl md:text-5xl font-notch font-black uppercase mb-16 tracking-tight">Why spreadsheets are dangerous</h2>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { title: 'Stockouts Kill Growth', desc: 'Wasted ad spend and lost momentum when best-sellers vanish.' },
              { title: 'Over-ordering Traps Cash', desc: 'Money sitting in dead stock is money you can’t use for marketing.' },
              { title: 'Guesswork is Stressful', desc: 'Reordering based on "feeling" keeps you up at night.' },
              { title: 'No Warning System', desc: 'Spreadsheets don’t ping you 14 days before you run out.' },
            ].map((card, i) => (
              <div key={i} className="bg-white p-10 rounded-30 border border-gray-100 shadow-sm hover:shadow-xl hover:border-black transition-all text-left group">
                 <h4 className="font-black font-notch text-xl uppercase mb-3 group-hover:text-neon transition-colors bg-black text-white inline-block px-2">{card.title}</h4>
                 <p className="text-gray-500 leading-relaxed text-lg">{card.desc}</p>
              </div>
            ))}
         </div>
      </section>

      {/* 4. The Solution */}
      <section className="py-24 bg-black text-white px-6 rounded-t-[50px] md:rounded-t-[80px]">
         <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-16">
            <div className="flex-1 order-2 md:order-1">
               <h2 className="text-5xl md:text-6xl font-notch font-black uppercase mb-10 leading-none tracking-tighter">We fix the <span className="text-neon">chaos.</span></h2>
               <ul className="space-y-6 mb-12">
                  {[
                    'A ranked Order Now list based on velocity',
                    'Stockout Soon alerts before it’s urgent',
                    'Clear quantities based on lead time & safety buffer',
                    'Weekly AI summary of what changed'
                  ].map(item => (
                    <li key={item} className="flex gap-4 items-start text-lg md:text-xl font-medium">
                       <span className="text-neon mt-1">✓</span> {item}
                    </li>
                  ))}
               </ul>
               <div className="p-6 bg-white/10 rounded-20 border border-white/10">
                  <p className="text-sm text-gray-300 font-medium italic">
                    "All quantities are calculated in code using standard inventory formulas. AI is used only to explain and prioritize decisions."
                  </p>
               </div>
            </div>
            
            <div className="flex-1 w-full relative order-1 md:order-2">
               <div className="absolute inset-0 bg-neon/20 blur-3xl rounded-full animate-pulse"></div>
               {/* CSS-only representation of the UI */}
               <div className="relative z-10 bg-white text-black p-8 rounded-30 border border-gray-200 shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-700 min-h-[400px] flex flex-col">
                  <div className="flex items-center gap-3 mb-6">
                     <div className="w-1.5 h-8 bg-neon rounded-full"></div>
                     <h3 className="text-2xl font-black font-notch uppercase">Executive Summary</h3>
                  </div>
                  <div className="space-y-3 mb-8">
                     <div className="h-2 bg-gray-100 rounded w-full"></div>
                     <div className="h-2 bg-gray-100 rounded w-5/6"></div>
                     <div className="h-2 bg-gray-100 rounded w-4/6"></div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 mb-4">
                     <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-sm font-notch uppercase">Ceramic Mug</span>
                        <span className="bg-neon px-2 py-0.5 rounded text-[10px] font-black uppercase">Reorder</span>
                     </div>
                     <p className="text-xs text-gray-500">Stockout in 8 days. 7d velocity is trending up.</p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                     <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-sm font-notch uppercase">Cotton Tote</span>
                        <span className="bg-gray-200 px-2 py-0.5 rounded text-[10px] font-black uppercase">Watch</span>
                     </div>
                     <p className="text-xs text-gray-500">Coverage healthy (22 days). No action needed.</p>
                  </div>
               </div>
            </div>
         </div>
      </section>

      {/* 5. How It Works */}
      <section className="py-24 px-6 max-w-5xl mx-auto">
         <h2 className="text-4xl font-notch font-black uppercase text-center mb-16">3 Steps to clarity</h2>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Export CSV', desc: 'Export your inventory file from Shopify.', time: '30 seconds' },
              { step: '02', title: 'Upload', desc: 'Drag and drop it into our secure dashboard.', time: '1 minute' },
              { step: '03', title: 'Get Plan', desc: 'Instant analysis and PDF download.', time: 'Instant' },
            ].map((s, i) => (
               <div key={i} className="text-center group p-6 rounded-30 hover:bg-gray-50 transition-colors">
                  <div className="w-16 h-16 rounded-full border-2 border-black flex items-center justify-center text-xl font-black font-notch mx-auto mb-6 group-hover:bg-neon group-hover:border-neon transition-colors group-hover:scale-110 duration-300">
                     {s.step}
                  </div>
                  <h4 className="text-xl font-bold mb-3 uppercase font-notch">{s.title}</h4>
                  <p className="text-gray-500 text-sm mb-6 h-10 px-4">{s.desc}</p>
                  <span className="text-[10px] font-black uppercase tracking-widest bg-gray-100 px-3 py-1 rounded-full group-hover:bg-black group-hover:text-white transition-colors">{s.time}</span>
               </div>
            ))}
         </div>
      </section>

      {/* 7. Pricing Preview */}
      <section className="py-20 bg-neon/5 border-y border-neon/10 text-center px-6">
         <p className="text-xl md:text-2xl font-black font-notch uppercase mb-4">
            Plans start at £49/month after your free report.
         </p>
         <button onClick={onViewPricing} className="text-sm font-bold underline underline-offset-4 hover:text-gray-600 font-urbanist">
            See full pricing →
         </button>
      </section>

      {/* 8. Trust & Footer */}
      <footer className="py-24 px-6 bg-white text-center">
         <div className="max-w-3xl mx-auto mb-20">
            <h2 className="text-5xl md:text-6xl font-notch font-black uppercase mb-10 leading-[0.85] tracking-tighter">Get your free restock report</h2>
            <button 
              onClick={onGetStarted}
              className="bg-black text-white px-12 py-6 rounded-full font-notch font-black text-xl uppercase shadow-2xl hover:scale-105 active:scale-95 transition-all mb-6"
            >
              Upload my Shopify export
            </button>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">No credit card • Cancel anytime</p>
         </div>

         <div className="flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto border-t border-gray-100 pt-10 text-xs text-gray-400 font-medium font-urbanist">
            <div className="flex flex-wrap justify-center gap-6 mb-4 md:mb-0">
               <span>&copy; 2024 RestockPlanner</span>
               <span>Read-only access</span>
               <span>We never place orders</span>
            </div>
            <div className="flex gap-6">
               <a href="#" className="hover:text-black transition-colors">Privacy Policy</a>
               <a href="#" className="hover:text-black transition-colors">Terms of Service</a>
               <a href="#" className="hover:text-black transition-colors">Contact Support</a>
            </div>
         </div>
      </footer>
    </div>
  );
};

export default LandingPage;