
import React, { useState, useRef } from 'react';
import { StoreAssumptions } from '../types';
import { validateCSV, CSVValidationResult } from '../services/inventoryLogic';

interface OnboardingPageProps {
  onComplete: (assumptions: Partial<StoreAssumptions>) => void;
  defaultEmail: string;
}

const OnboardingPage: React.FC<OnboardingPageProps> = ({ onComplete, defaultEmail }) => {
  const [file, setFile] = useState<File | null>(null);
  const [validationResult, setValidationResult] = useState<CSVValidationResult | null>(null);
  const [leadTime, setLeadTime] = useState(10);
  const [safetyBuffer, setSafetyBuffer] = useState(3);
  const [frequency, setFrequency] = useState<'weekly' | '3x' | 'daily'>('weekly');
  const [email, setEmail] = useState(defaultEmail);
  const [fit, setFit] = useState<'own' | 'dropship' | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    setFile(file);
    // Mock CSV reading
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const result = validateCSV(text || "SKU,Name,Stock\nMock,Data,0");
      setValidationResult(result);
    };
    reader.readAsText(file);
  };

  const handleDownloadExample = (e: React.MouseEvent) => {
    e.stopPropagation();
    const headers = "SKU,Name,Current Stock,Sales (Last 7 Days),Sales (Last 30 Days)\n";
    const rows = [
      "MUG-001,Ceramic Mug - Black,15,14,50",
      "TSHIRT-WHT-S,Basic White Tee (S),120,5,25",
      "NOTEBOOK-TAN,Leather Notebook,80,8,30"
    ].join("\n");
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'example_inventory_data.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = () => {
    if (!file || (validationResult && validationResult.stats.processed === 0)) {
      alert("Please upload a valid inventory CSV first.");
      return;
    }
    if (fit === 'dropship') return;

    setIsProcessing(true);
    // Simulate processing time
    setTimeout(() => {
      onComplete({
        leadTime,
        safetyBuffer,
        // reportDate logic handled in App or backend usually, but for mock we rely on default
      });
    }, 2000);
  };

  if (fit === 'dropship') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-white animate-in fade-in zoom-in-95 duration-500">
        <div className="max-w-md text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-2xl">👋</span>
          </div>
          <h2 className="text-3xl font-black font-notch uppercase mb-4">Thanks for checking us out.</h2>
          <p className="text-gray-500 font-urbanist text-lg mb-8 leading-relaxed">
            RestockPlanner is built specifically for merchants who hold their own inventory. 
            Since you use dropshipping or POD, our stockout calculations won't be helpful for you right now.
          </p>
          <button 
            onClick={() => setFit(null)}
            className="text-xs font-bold font-notch uppercase underline tracking-widest text-gray-400 hover:text-black"
          >
            I made a mistake, go back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-12 px-6 font-urbanist animate-in fade-in duration-700">
      <div className="max-w-3xl mx-auto pb-32">
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-notch font-black uppercase tracking-tight mb-4">
            Let's build your plan.
          </h1>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            We need a few details to generate your first report. This takes about 2 minutes.
          </p>
        </header>

        <div className="space-y-12">
          
          {/* 1. Inventory Upload */}
          <section className="bg-white rounded-30 border border-gray-200 p-8 shadow-sm transition-all hover:shadow-md">
            <div className="flex items-center justify-between mb-6">
               <div className="flex items-center gap-3">
                 <div className="w-8 h-8 bg-black text-neon rounded-full flex items-center justify-center font-black font-notch text-sm">1</div>
                 <h3 className="text-xl font-black font-notch uppercase">Inventory Data</h3>
               </div>
               {file && validationResult?.stats.processed! > 0 && <span className="text-green-600 text-xs font-bold uppercase tracking-widest">✓ Validated</span>}
            </div>
            
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-20 p-10 text-center cursor-pointer transition-all group ${file ? 'border-neon bg-neon/5' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileSelect} 
                className="hidden" 
                accept=".csv"
              />
              {file ? (
                <div>
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl shadow-sm">📄</div>
                  <p className="font-bold text-lg mb-1">{file.name}</p>
                  
                  {validationResult && (
                    <div className="mt-4 space-y-2">
                       <div className="flex justify-center gap-4 text-xs uppercase font-bold tracking-widest">
                          <span className="text-green-600">{validationResult.stats.processed} Rows Ready</span>
                          {validationResult.stats.skipped > 0 && <span className="text-red-500">{validationResult.stats.skipped} Rows Skipped</span>}
                       </div>
                       {validationResult.stats.skipped > 0 && (
                          <div className="bg-red-50 p-3 rounded-lg text-left max-h-32 overflow-y-auto text-xs font-mono text-red-600 mt-2">
                             <p className="font-bold mb-1">Errors:</p>
                             {validationResult.errors.slice(0, 5).map((err, i) => (
                               <div key={i}>Row {err.row}: {err.message}</div>
                             ))}
                             {validationResult.errors.length > 5 && <div>...and {validationResult.errors.length - 5} more</div>}
                          </div>
                       )}
                    </div>
                  )}

                  <button 
                    onClick={(e) => { e.stopPropagation(); setFile(null); setValidationResult(null); }}
                    className="mt-6 text-[10px] font-black uppercase text-red-500 hover:underline"
                  >
                    Remove & Re-upload
                  </button>
                </div>
              ) : (
                <div>
                   <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl group-hover:scale-110 transition-transform">📂</div>
                   <p className="font-bold text-lg mb-2">Drag & drop your Shopify CSV here</p>
                   <p className="text-sm text-gray-400 mb-6">or click to browse files</p>
                   <button 
                     onClick={handleDownloadExample}
                     className="inline-block bg-white border border-gray-200 px-4 py-2 rounded-lg text-xs font-bold text-gray-500 hover:text-black transition-colors"
                   >
                     Download Example CSV
                   </button>
                </div>
              )}
            </div>
          </section>

          {/* 2. Lead Time & Buffer */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-30 border border-gray-200 p-8 shadow-sm">
               <div className="flex items-center gap-3 mb-6">
                 <div className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center font-black font-notch text-sm">2</div>
                 <h3 className="text-xl font-black font-notch uppercase">Lead Time</h3>
               </div>
               <label className="block text-sm font-bold text-gray-700 mb-2">
                 Days to receive stock after ordering?
               </label>
               <input 
                 type="number"
                 value={leadTime}
                 onChange={(e) => setLeadTime(Number(e.target.value))}
                 className="w-full bg-light border-transparent focus:bg-white focus:border-neon p-4 rounded-xl font-notch font-black text-2xl outline-none transition-all mb-3"
               />
               <p className="text-xs text-gray-400 leading-snug">Used to estimate stockout risk for all SKUs. You can change this later.</p>
            </div>

            <div className="bg-white rounded-30 border border-gray-200 p-8 shadow-sm">
               <div className="flex items-center gap-3 mb-6">
                 <div className="w-8 h-8 bg-gray-200 text-gray-500 rounded-full flex items-center justify-center font-black font-notch text-sm">3</div>
                 <h3 className="text-xl font-black font-notch uppercase text-gray-500">Safety Buffer</h3>
               </div>
               <label className="block text-sm font-bold text-gray-700 mb-2">
                 Extra days of stock (Optional)?
               </label>
               <input 
                 type="number"
                 value={safetyBuffer}
                 onChange={(e) => setSafetyBuffer(Number(e.target.value))}
                 className="w-full bg-light border-transparent focus:bg-white focus:border-neon p-4 rounded-xl font-notch font-black text-2xl outline-none transition-all mb-3"
               />
               <p className="text-xs text-gray-400 leading-snug">Helps protect against demand spikes or supplier delays.</p>
            </div>
          </section>

          {/* 3. Frequency & Email */}
          <section className="bg-white rounded-30 border border-gray-200 p-8 shadow-sm">
             <div className="flex items-center gap-3 mb-8">
               <div className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center font-black font-notch text-sm">4</div>
               <h3 className="text-xl font-black font-notch uppercase">Report Preferences</h3>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
               <div>
                  <label className="block text-[10px] font-black font-notch uppercase tracking-widest text-gray-400 mb-3">Report Frequency</label>
                  <div className="space-y-3">
                    {[
                      { id: 'weekly', label: 'Weekly', sub: 'Recommended' },
                      { id: '3x', label: '3x Per Week', sub: 'Pro Plan' },
                      { id: 'daily', label: 'Daily', sub: 'Enterprise' }
                    ].map(opt => (
                      <div 
                        key={opt.id}
                        onClick={() => opt.id === 'weekly' && setFrequency(opt.id as any)}
                        className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${frequency === opt.id ? 'border-black bg-black text-white' : 'border-gray-200 hover:border-gray-300 bg-white text-gray-500'} ${opt.id !== 'weekly' ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                         <div>
                           <span className="font-bold text-sm block">{opt.label}</span>
                           <span className={`text-xs ${frequency === opt.id ? 'text-gray-400' : 'text-gray-300'}`}>{opt.sub}</span>
                         </div>
                         {frequency === opt.id && <div className="w-3 h-3 bg-neon rounded-full" />}
                      </div>
                    ))}
                  </div>
               </div>

               <div>
                 <label className="block text-[10px] font-black font-notch uppercase tracking-widest text-gray-400 mb-3">Alert Email</label>
                 <input 
                   type="email"
                   value={email}
                   onChange={(e) => setEmail(e.target.value)}
                   className="w-full bg-light border-transparent focus:bg-white focus:border-neon p-4 rounded-xl font-urbanist font-medium text-lg outline-none transition-all mb-3"
                   placeholder="name@store.com"
                 />
                 <p className="text-xs text-gray-400 leading-snug">We only email when action is needed.</p>
               </div>
             </div>
          </section>

          {/* 4. Fit Confirmation */}
          <section className="bg-gray-50 rounded-30 border border-gray-200 p-8">
             <div className="flex items-center gap-3 mb-6">
               <div className="w-8 h-8 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center font-black font-notch text-sm">?</div>
               <h3 className="text-xl font-black font-notch uppercase">One last check</h3>
             </div>
             <p className="font-bold text-gray-900 mb-4">Do you hold your own inventory?</p>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <button 
                 onClick={() => setFit('own')}
                 className={`p-4 rounded-xl border text-left transition-all ${fit === 'own' ? 'border-neon bg-white shadow-md ring-1 ring-neon' : 'border-gray-200 bg-white hover:border-gray-300'}`}
               >
                 <span className="block font-black font-notch text-sm uppercase mb-1">Yes, we stock products</span>
                 <span className="text-xs text-gray-500">I have a warehouse or storage location.</span>
               </button>
               <button 
                 onClick={() => setFit('dropship')}
                 className={`p-4 rounded-xl border text-left transition-all border-gray-200 bg-white hover:border-gray-300`}
               >
                 <span className="block font-black font-notch text-sm uppercase mb-1">No, I Dropship</span>
                 <span className={`text-xs text-gray-500`}>Print-on-demand or 3rd party fulfillment.</span>
               </button>
             </div>
          </section>

          {/* CTA */}
          <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-100 z-50 flex justify-center shadow-[0_-5px_30px_rgba(0,0,0,0.1)]">
             <button 
               onClick={handleSubmit}
               disabled={!file || !fit || isProcessing || (validationResult?.stats.processed === 0)}
               className="w-full max-w-md bg-neon text-black py-5 rounded-full font-notch font-black text-xl uppercase shadow-xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 disabled:shadow-none flex items-center justify-center gap-3"
             >
               {isProcessing ? (
                 <>
                   <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                   Generating Report...
                 </>
               ) : (
                 <>
                   Generate My Restock Report
                   <span className="text-xs font-bold bg-black/10 px-2 py-0.5 rounded text-black/60">~30s</span>
                 </>
               )}
             </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
