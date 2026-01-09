import React, { useState } from 'react';
import { StoreAssumptions } from '../types';

interface SettingsPageProps {
  assumptions: StoreAssumptions;
  onSave: (newAssumptions: StoreAssumptions) => void;
  onCancel: () => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ assumptions, onSave, onCancel }) => {
  // Local state for logic assumptions
  const [formData, setFormData] = useState<StoreAssumptions>({
    ...assumptions,
    salesWindow: assumptions.salesWindow || 'auto'
  });

  // Local state for UI preferences (mocked for MVP)
  const [stockoutThreshold, setStockoutThreshold] = useState('14');
  const [alertFrequency, setAlertFrequency] = useState('urgent');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [alertEmail, setAlertEmail] = useState('store-admin@myshopify.com');
  
  const [reportFrequency, setReportFrequency] = useState('weekly');
  const [reportEmailEnabled, setReportEmailEnabled] = useState(true);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showMethodology, setShowMethodology] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSave = () => {
    onSave(formData);
    setToastMessage("Settings updated. Changes will apply to the next report.");
    
    // Clear toast after 3 seconds
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const Toggle = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
    <div 
      onClick={() => onChange(!checked)} 
      className={`w-12 h-7 rounded-full flex items-center px-1 cursor-pointer transition-colors duration-300 ${checked ? 'bg-neon' : 'bg-gray-200'}`}
    >
      <div className={`w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform duration-300 ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
    </div>
  );

  const presets = ['7', '10', '14'];
  const isCustom = !presets.includes(stockoutThreshold);

  return (
    <div className="max-w-4xl mx-auto py-12 px-6 animate-in fade-in duration-500 pb-32">
      <header className="mb-12">
        <h2 className="text-4xl font-notch font-black uppercase tracking-tight mb-4">Settings & Alerts</h2>
        <p className="text-gray-500 font-urbanist text-lg">Control your inventory assumptions and notification preferences.</p>
      </header>

      {/* 1. Alert Settings */}
      <section className="bg-white border border-gray-100 rounded-30 p-8 lg:p-10 mb-8 shadow-sm">
        <div className="flex items-center gap-3 mb-8">
           <div className="w-2 h-6 bg-neon rounded-full" />
           <h3 className="font-notch text-2xl font-black uppercase">Alert Settings</h3>
        </div>

        <div className="space-y-8">
          {/* Stockout Alert Threshold */}
          <div>
            <label className="block text-[10px] font-black font-notch uppercase tracking-widest text-gray-400 mb-4">Stockout Alert Threshold</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {presets.map((days) => (
                <button
                  key={days}
                  onClick={() => setStockoutThreshold(days)}
                  className={`p-4 rounded-20 border text-left transition-all ${stockoutThreshold === days ? 'border-neon bg-neon/5 ring-1 ring-neon' : 'border-gray-200 hover:border-gray-300'}`}
                >
                  <span className="block font-black font-notch text-lg">{days} Days</span>
                  <span className="text-[10px] text-gray-400 font-urbanist uppercase tracking-wider">Before stockout</span>
                </button>
              ))}

              {/* Custom Input Option */}
              <div 
                className={`p-4 rounded-20 border text-left transition-all cursor-pointer ${isCustom ? 'border-neon bg-neon/5 ring-1 ring-neon' : 'border-gray-200 hover:border-gray-300'}`}
                onClick={() => {
                  if (!isCustom) setStockoutThreshold('21');
                }}
              >
                 <div className="flex flex-col h-full justify-between">
                    <span className="block font-black font-notch text-lg mb-1">Custom</span>
                    {isCustom ? (
                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <input 
                          type="number" 
                          value={stockoutThreshold}
                          onChange={(e) => setStockoutThreshold(e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1 text-sm font-bold outline-none focus:border-neon focus:ring-1 focus:ring-neon"
                          autoFocus
                        />
                        <span className="text-[10px] font-bold uppercase text-gray-400">Days</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-gray-400 font-urbanist uppercase tracking-wider">Set your own</span>
                    )}
                 </div>
              </div>
            </div>
            <p className="text-xs text-gray-400 font-urbanist mt-3">Alerts are sent only when action is needed.</p>
          </div>

          <hr className="border-gray-50" />

          {/* Alert Frequency */}
          <div>
            <label className="block text-[10px] font-black font-notch uppercase tracking-widest text-gray-400 mb-4">Alert Frequency</label>
            <div className="flex flex-col md:flex-row gap-6">
              {[
                { id: 'urgent', label: 'Urgent Only', sub: 'Recommended' },
                { id: 'daily', label: 'Daily Summary', sub: 'Every morning' },
                { id: 'off', label: 'Off', sub: 'Pause alerts' }
              ].map((opt) => (
                <label key={opt.id} className="flex items-center gap-3 cursor-pointer group">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${alertFrequency === opt.id ? 'border-black' : 'border-gray-300'}`}>
                    {alertFrequency === opt.id && <div className="w-2.5 h-2.5 bg-black rounded-full" />}
                  </div>
                  <input 
                    type="radio" 
                    name="frequency" 
                    value={opt.id} 
                    checked={alertFrequency === opt.id}
                    onChange={(e) => setAlertFrequency(e.target.value)}
                    className="hidden" 
                  />
                  <div>
                    <span className={`block font-bold font-urbanist text-sm ${alertFrequency === opt.id ? 'text-black' : 'text-gray-500'}`}>{opt.label}</span>
                    <span className="text-xs text-gray-400">{opt.sub}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <hr className="border-gray-50" />

          {/* Alert Delivery */}
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-6">
            <div className="flex-grow">
              <label className="block text-[10px] font-black font-notch uppercase tracking-widest text-gray-400 mb-2">Alert Email Address</label>
              <input 
                type="email" 
                value={alertEmail}
                onChange={(e) => setAlertEmail(e.target.value)}
                className="w-full max-w-md bg-light border-transparent focus:bg-white focus:border-neon p-3 rounded-xl font-urbanist text-sm outline-none transition-all"
              />
            </div>
            <div className="flex items-center gap-4 bg-light p-4 rounded-20">
               <span className="text-xs font-bold font-urbanist uppercase">Email Alerts</span>
               <Toggle checked={emailAlerts} onChange={setEmailAlerts} />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Inventory Assumptions */}
      <section className="bg-white border border-gray-100 rounded-30 p-8 lg:p-10 mb-8 shadow-sm">
        <div className="flex items-center gap-3 mb-8">
           <div className="w-2 h-6 bg-black rounded-full" />
           <h3 className="font-notch text-2xl font-black uppercase">Inventory Assumptions</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div>
            <label className="block text-[10px] font-black font-notch uppercase tracking-widest text-gray-400 mb-2">Default Lead Time (Days)</label>
            <input 
              type="number" 
              value={formData.leadTime}
              onChange={(e) => setFormData({...formData, leadTime: parseInt(e.target.value) || 0})}
              className="w-full bg-light border-transparent focus:bg-white focus:border-neon p-4 rounded-20 font-notch font-black text-xl outline-none transition-all"
            />
            <p className="text-xs text-gray-400 font-urbanist mt-2">Average time to receive stock after ordering.</p>
          </div>
          <div>
            <label className="block text-[10px] font-black font-notch uppercase tracking-widest text-gray-400 mb-2">Safety Buffer (Days)</label>
            <input 
              type="number" 
              value={formData.safetyBuffer}
              onChange={(e) => setFormData({...formData, safetyBuffer: parseInt(e.target.value) || 0})}
              className="w-full bg-light border-transparent focus:bg-white focus:border-neon p-4 rounded-20 font-notch font-black text-xl outline-none transition-all"
            />
            <p className="text-xs text-gray-400 font-urbanist mt-2">Extra cushion to reorder recommendations.</p>
          </div>
        </div>

        <div className="border-t border-gray-50 pt-6">
          <button 
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-2 text-[10px] font-black font-notch uppercase tracking-widest text-gray-400 hover:text-black transition-colors"
          >
            <span>{showAdvanced ? 'Hide Advanced' : 'Show Advanced'}</span>
            <span className={`transform transition-transform ${showAdvanced ? 'rotate-180' : ''}`}>▼</span>
          </button>

          {showAdvanced && (
            <div className="mt-6 animate-in slide-in-from-top-2 fade-in">
              <label className="block text-[10px] font-black font-notch uppercase tracking-widest text-gray-400 mb-4">Sales Window Preference</label>
              <div className="flex flex-wrap gap-4">
                 {[
                   { val: 'auto', label: 'Auto (Recommended)' },
                   { val: '7d', label: 'Last 7 Days (Reactive)' },
                   { val: '30d', label: 'Last 30 Days (Stable)' }
                 ].map((opt) => (
                   <button
                     key={opt.val}
                     onClick={() => setFormData({...formData, salesWindow: opt.val as any})}
                     className={`px-6 py-3 rounded-full text-xs font-bold font-urbanist transition-all border ${formData.salesWindow === opt.val ? 'bg-black text-white border-black' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'}`}
                   >
                     {opt.label}
                   </button>
                 ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. Reports & Emails */}
      <section className="bg-white border border-gray-100 rounded-30 p-8 lg:p-10 mb-8 shadow-sm">
        <div className="flex items-center gap-3 mb-8">
           <div className="w-2 h-6 bg-gray-200 rounded-full" />
           <h3 className="font-notch text-2xl font-black uppercase text-gray-500">Reports & Emails</h3>
        </div>

        <div className="flex flex-col md:flex-row justify-between md:items-center gap-8">
           <div>
              <label className="block text-[10px] font-black font-notch uppercase tracking-widest text-gray-400 mb-2">Full Report Frequency</label>
              <select 
                value={reportFrequency} 
                onChange={(e) => setReportFrequency(e.target.value)}
                className="bg-light border-none px-4 py-3 pr-10 rounded-xl font-bold font-urbanist text-sm outline-none cursor-pointer"
              >
                <option value="weekly">Weekly</option>
                <option value="3x">3x Per Week</option>
                <option value="daily">Daily</option>
              </select>
           </div>
           
           <div className="flex items-center justify-between gap-6 p-4 bg-light rounded-20 min-w-[200px]">
              <div className="flex flex-col">
                <span className="text-xs font-bold font-urbanist uppercase">Email Reports</span>
                <span className="text-[10px] text-gray-400">PDF attached</span>
              </div>
              <Toggle checked={reportEmailEnabled} onChange={setReportEmailEnabled} />
           </div>
        </div>
      </section>

      {/* 4. Confidence & Transparency */}
      <section className="bg-light/50 border border-gray-100 rounded-30 p-8 lg:p-10 mb-8">
         <h3 className="font-notch text-lg font-black uppercase mb-4 text-gray-400">Transparency</h3>
         <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-lg shadow-sm">ℹ️</div>
            <div>
              <h4 className="font-bold font-urbanist text-sm mb-1">How recommendations are calculated</h4>
              <p className="text-sm text-gray-500 leading-relaxed font-urbanist mb-3">
                 All quantities and stockout dates are calculated deterministically based on your sales velocity and lead time assumptions. 
                 AI is used only to explain and prioritize results, not to perform the math.
              </p>
              <button 
                onClick={() => setShowMethodology(true)} 
                className="text-xs font-black font-notch uppercase underline underline-offset-4 decoration-neon decoration-2 hover:text-gray-600 transition-colors"
              >
                Read Methodology
              </button>
            </div>
         </div>
      </section>

      {/* 5. Account Basics */}
      <section className="bg-white border border-gray-100 rounded-30 p-8 lg:p-10 mb-12 shadow-sm opacity-60 hover:opacity-100 transition-opacity">
         <h3 className="font-notch text-lg font-black uppercase mb-6 text-gray-400">Account Basics</h3>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
               <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Store Name</p>
               <p className="font-urbanist font-bold text-sm">Neon Concept Store</p>
            </div>
            <div>
               <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Data Source</p>
               <p className="font-urbanist font-bold text-sm">Shopify API (Connected)</p>
            </div>
            <div>
               <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Timezone</p>
               <p className="font-urbanist font-bold text-sm">Europe/London (GMT)</p>
            </div>
         </div>
      </section>

      {/* 6. Save / Cancel Actions */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-100 z-50 flex justify-center gap-4 shadow-2xl">
         <button 
           onClick={onCancel}
           className="px-10 py-4 rounded-full font-notch font-black text-sm uppercase text-gray-400 hover:text-black hover:bg-light transition-all"
         >
           Cancel
         </button>
         <button 
           onClick={handleSave}
           className="px-10 py-4 rounded-full font-notch font-black text-sm uppercase bg-black text-white hover:scale-105 active:scale-95 transition-all shadow-xl"
         >
           Save Changes
         </button>
      </div>

      {/* Methodology Modal */}
      {showMethodology && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
            onClick={() => setShowMethodology(false)}
          />
          <div className="relative bg-white rounded-30 p-8 md:p-12 max-w-3xl w-full shadow-2xl animate-in fade-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowMethodology(false)}
              className="absolute top-6 right-6 w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors font-bold"
            >
              ✕
            </button>
            
            <div className="flex items-center gap-3 mb-8">
               <div className="w-2 h-8 bg-neon rounded-full" />
               <h2 className="text-3xl font-black font-notch uppercase tracking-tighter">Calculation Methodology</h2>
            </div>

            <div className="space-y-8 font-urbanist text-gray-600">
               <p className="text-lg leading-relaxed text-black font-medium">
                 We believe in transparency. RestockPlanner uses standard deterministic inventory formulas to calculate your recommendations. AI is used solely to summarize these results, not to compute them.
               </p>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="bg-gray-50 p-6 rounded-20 border border-gray-100">
                    <h4 className="font-notch font-black text-sm uppercase mb-2 text-black">1. Sales Velocity</h4>
                    <p className="text-sm mb-2">How fast products are selling.</p>
                    <code className="block bg-white p-3 rounded-lg text-xs font-mono border border-gray-200 text-gray-500">
                      Velocity = (Units Sold in Period) / (Days in Period)
                    </code>
                    <p className="text-xs mt-2 italic">We calculate both 7-day and 30-day velocity to detect trends.</p>
                 </div>

                 <div className="bg-gray-50 p-6 rounded-20 border border-gray-100">
                    <h4 className="font-notch font-black text-sm uppercase mb-2 text-black">2. Days of Cover</h4>
                    <p className="text-sm mb-2">How long current stock will last.</p>
                    <code className="block bg-white p-3 rounded-lg text-xs font-mono border border-gray-200 text-gray-500">
                      Cover = Current Stock / Daily Velocity
                    </code>
                 </div>

                 <div className="bg-gray-50 p-6 rounded-20 border border-gray-100">
                    <h4 className="font-notch font-black text-sm uppercase mb-2 text-black">3. Reorder Point</h4>
                    <p className="text-sm mb-2">When you should place an order.</p>
                    <code className="block bg-white p-3 rounded-lg text-xs font-mono border border-gray-200 text-gray-500">
                      Trigger = (Lead Time + Safety Buffer) * Velocity
                    </code>
                 </div>

                 <div className="bg-gray-50 p-6 rounded-20 border border-gray-100">
                    <h4 className="font-notch font-black text-sm uppercase mb-2 text-black">4. Suggested Quantity</h4>
                    <p className="text-sm mb-2">How much to buy.</p>
                    <code className="block bg-white p-3 rounded-lg text-xs font-mono border border-gray-200 text-gray-500">
                      Qty = (Target Days * Velocity) - Current Stock
                    </code>
                 </div>
               </div>

               <div className="border-t border-gray-100 pt-6">
                 <h4 className="font-notch font-black text-sm uppercase mb-2 text-black">The Role of AI</h4>
                 <p className="text-sm">
                   Gemini AI receives the final calculated numbers. It does not perform math. Its role is to:
                 </p>
                 <ul className="list-disc pl-5 mt-2 space-y-1 text-sm">
                   <li>Analyze the "Reason Codes" generated by our logic (e.g., "Velocity Spiking").</li>
                   <li>Prioritize the list based on urgency (Stockout Date).</li>
                   <li>Write the plain-English summary and email drafts.</li>
                 </ul>
               </div>
            </div>

            <div className="mt-10 text-center">
              <button 
                onClick={() => setShowMethodology(false)}
                className="bg-black text-white px-8 py-3 rounded-full font-notch font-black text-xs uppercase tracking-widest hover:scale-105 transition-transform"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 left-1/2 transform -translate-x-1/2 bg-black text-white px-8 py-4 rounded-full shadow-2xl z-[100] animate-in slide-in-from-bottom-5 fade-in">
           <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-neon rounded-full animate-pulse" />
              <p className="font-notch font-black text-xs uppercase tracking-widest">{toastMessage}</p>
           </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;