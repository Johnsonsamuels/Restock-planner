
import React, { useState } from 'react';
import { SKU, StoreAssumptions, StockAction, ConfidenceScore, SKUStatus, InventoryReport } from '../types';

interface DashboardPageProps {
  inventory: SKU[];
  assumptions: StoreAssumptions;
  aiSummary: string | null;
  isGenerating: boolean;
  onRunAudit: () => void;
  onSKUClick: (sku: SKU) => void;
  onNavigateToSettings: () => void;
  onDownloadReport: () => void;
  reportHistory: InventoryReport[];
  onStatusChange: (skuId: string, status: SKUStatus) => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({
  inventory,
  assumptions,
  aiSummary,
  isGenerating,
  onRunAudit,
  onSKUClick,
  onNavigateToSettings,
  onDownloadReport,
  reportHistory,
  onStatusChange
}) => {
  // Filter active items for main views, but keep reference to others for stats if needed
  const activeInventory = inventory; 

  const reorderItems = activeInventory
    .filter(i => i.recommendedAction === StockAction.REORDER)
    .sort((a, b) => {
      // Sort active first, then by days of cover
      if (a.status === SKUStatus.ACTIVE && b.status !== SKUStatus.ACTIVE) return -1;
      if (a.status !== SKUStatus.ACTIVE && b.status === SKUStatus.ACTIVE) return 1;
      return a.daysOfCover - b.daysOfCover;
    });

  const stockoutSoonItems = activeInventory
    .filter(i => i.daysOfCover < 14 && i.recommendedAction !== StockAction.OVERSTOCK && i.recommendedAction !== StockAction.REORDER)
    .sort((a, b) => a.daysOfCover - b.daysOfCover);

  const overstockItems = activeInventory.filter(i => i.recommendedAction === StockAction.OVERSTOCK);

  // KPI Calculations
  const urgentCount = reorderItems.filter(i => i.status === SKUStatus.ACTIVE).length;
  const riskCount = stockoutSoonItems.filter(i => i.status === SKUStatus.ACTIVE).length;
  const excessCount = overstockItems.length;
  
  const allStockoutDates = activeInventory
    .filter(i => i.status === SKUStatus.ACTIVE && i.daysOfCover < 999)
    .map(i => new Date(i.stockoutDate).getTime());
  const nextStockoutDate = allStockoutDates.length > 0 
    ? new Date(Math.min(...allStockoutDates)).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    : 'None';

  const getConfidenceColor = (score: ConfidenceScore) => {
    switch(score) {
      case ConfidenceScore.HIGH: return 'text-green-600 bg-green-50 border-green-200';
      case ConfidenceScore.MEDIUM: return 'text-orange-600 bg-orange-50 border-orange-200';
      case ConfidenceScore.LOW: return 'text-red-600 bg-red-50 border-red-200';
    }
  };

  const isDataStale = assumptions.lastRun && (new Date().getTime() - new Date(assumptions.lastRun).getTime()) > 86400000; // 24 hours

  return (
    <div className="min-h-screen bg-gray-50/50 pb-32 font-urbanist text-black animate-in fade-in duration-500">
      
      {/* A. Header / Context Bar */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40 px-6 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-neon font-black font-notch text-lg">
              NC
            </div>
            <div>
              <div className="flex items-center gap-2">
                 <h1 className="font-notch font-black text-lg uppercase leading-none">Neon Concept Store</h1>
                 <span className="bg-gray-100 text-gray-500 text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider">Starter Plan</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                   {isDataStale ? <span className="text-red-500 flex items-center gap-1">⚠ Data Stale</span> : <span className="text-green-600">● Live Data</span>}
                </span>
                <span className="text-gray-300">|</span>
                <span className="text-[10px] text-gray-400">Last run: {assumptions.lastRun ? new Date(assumptions.lastRun).toLocaleString() : 'Never'}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <button 
              onClick={onRunAudit}
              disabled={isGenerating}
              className="hidden md:block text-[10px] font-black uppercase tracking-widest text-black hover:text-neon transition-colors disabled:opacity-50"
            >
              {isGenerating ? 'Refreshing...' : 'Refresh Data'}
            </button>
            <button 
              onClick={onNavigateToSettings}
              className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition-colors"
            >
              Settings
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        
        {/* B. Today's Summary (KPI Cards) */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
           {/* Card 1: Action Needed */}
           <div className="bg-white p-5 rounded-20 border border-gray-100 shadow-sm flex flex-col justify-between h-32 hover:border-black transition-colors cursor-pointer" onClick={() => document.getElementById('order-now')?.scrollIntoView({behavior:'smooth'})}>
              <div className="flex justify-between items-start">
                 <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Action Needed</span>
                 <div className="w-2 h-2 bg-neon rounded-full animate-pulse" />
              </div>
              <div>
                 <span className="text-4xl font-notch font-black leading-none">{urgentCount}</span>
                 <span className="text-xs font-bold text-gray-400 ml-1">SKUs</span>
              </div>
           </div>

           {/* Card 2: At Risk */}
           <div className="bg-white p-5 rounded-20 border border-gray-100 shadow-sm flex flex-col justify-between h-32">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Stockout Risk</span>
              <div>
                 <span className="text-4xl font-notch font-black leading-none text-red-500">{riskCount}</span>
                 <span className="text-xs font-bold text-gray-400 ml-1">SKUs</span>
              </div>
           </div>

           {/* Card 3: Overstock */}
           <div className="bg-white p-5 rounded-20 border border-gray-100 shadow-sm flex flex-col justify-between h-32">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Overstocked</span>
              <div>
                 <span className="text-4xl font-notch font-black leading-none text-gray-400">{excessCount}</span>
                 <span className="text-xs font-bold text-gray-400 ml-1">SKUs</span>
              </div>
           </div>

           {/* Card 4: Next Stockout */}
           <div className="bg-white p-5 rounded-20 border border-gray-100 shadow-sm flex flex-col justify-between h-32">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Next Stockout</span>
              <div>
                 <span className="text-2xl font-notch font-black leading-none">{nextStockoutDate}</span>
                 <p className="text-[9px] text-gray-400 mt-1 uppercase">Earliest forecasted date</p>
              </div>
           </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           {/* Left Column (2/3): Actionable Lists */}
           <div className="lg:col-span-2 space-y-8">
              
              {/* C. Order Now List */}
              <section id="order-now">
                 <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-black font-notch uppercase tracking-tight flex items-center gap-3">
                       Order Now 
                       <span className="bg-neon text-black px-2 py-0.5 rounded-full text-[10px] font-bold align-middle">{urgentCount}</span>
                    </h3>
                    <button onClick={onDownloadReport} className="text-[10px] font-black uppercase text-gray-400 hover:text-black">Export CSV</button>
                 </div>

                 <div className="bg-white rounded-30 border border-gray-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                       <table className="w-full text-left border-collapse">
                          <thead>
                             <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-gray-400">SKU / Product</th>
                                <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-gray-400 text-center">Qty</th>
                                <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-gray-400 text-center">Cover</th>
                                <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-gray-400">Reason / Confidence</th>
                                <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                             </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                             {reorderItems.length > 0 ? reorderItems.map((item) => {
                                const isActive = item.status === SKUStatus.ACTIVE;
                                return (
                                   <tr 
                                      key={item.id} 
                                      className={`group transition-all ${!isActive ? 'bg-gray-50 grayscale opacity-60' : 'hover:bg-gray-50'}`}
                                   >
                                      <td className="px-6 py-4 cursor-pointer" onClick={() => onSKUClick(item)}>
                                         <p className={`font-bold text-sm font-notch uppercase truncate max-w-[160px] ${isActive ? 'text-black' : 'text-gray-500 line-through'}`}>{item.name}</p>
                                         <p className="text-[9px] font-bold text-gray-400 uppercase">{item.sku}</p>
                                      </td>
                                      <td className="px-6 py-4 text-center cursor-pointer" onClick={() => onSKUClick(item)}>
                                         <span className="font-black font-notch text-lg">{item.suggestedQuantity}</span>
                                      </td>
                                      <td className="px-6 py-4 text-center cursor-pointer" onClick={() => onSKUClick(item)}>
                                         <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${item.daysOfCover < 14 ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-500'}`}>
                                            {item.daysOfCover}d
                                         </span>
                                      </td>
                                      <td className="px-6 py-4 cursor-pointer" onClick={() => onSKUClick(item)}>
                                         <div className="flex items-center gap-2 mb-1">
                                            <span className={`w-1.5 h-1.5 rounded-full ${item.confidence === ConfidenceScore.HIGH ? 'bg-green-500' : 'bg-orange-500'}`} />
                                            <span className="text-[10px] font-bold uppercase text-gray-500">{item.confidence}</span>
                                         </div>
                                         <p className="text-[10px] text-gray-400 truncate max-w-[140px]">{item.reasonCodes[0]}</p>
                                      </td>
                                      <td className="px-6 py-4 text-right">
                                         <div className="flex justify-end gap-1">
                                            <button 
                                               onClick={() => onStatusChange(item.id, isActive ? SKUStatus.ORDERED : SKUStatus.ACTIVE)}
                                               title={isActive ? "Mark Ordered" : "Reactivate"}
                                               className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all ${item.status === SKUStatus.ORDERED ? 'bg-black text-white border-black' : 'border-gray-200 text-gray-400 hover:border-black hover:text-black bg-white'}`}
                                            >
                                               ✓
                                            </button>
                                            <button 
                                               onClick={() => onStatusChange(item.id, isActive ? SKUStatus.IGNORED : SKUStatus.ACTIVE)}
                                               title="Ignore Alert"
                                               className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all ${item.status === SKUStatus.IGNORED ? 'bg-gray-200 text-gray-600 border-gray-200' : 'border-gray-200 text-gray-400 hover:border-black hover:text-black bg-white'}`}
                                            >
                                               Ø
                                            </button>
                                            <button 
                                               onClick={() => onStatusChange(item.id, isActive ? SKUStatus.COVERED : SKUStatus.ACTIVE)}
                                               title="Already Covered"
                                               className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all ${item.status === SKUStatus.COVERED ? 'bg-blue-50 text-blue-600 border-blue-200' : 'border-gray-200 text-gray-400 hover:border-black hover:text-black bg-white'}`}
                                            >
                                               ☂
                                            </button>
                                         </div>
                                      </td>
                                   </tr>
                                );
                             }) : (
                                <tr>
                                   <td colSpan={5} className="px-6 py-12 text-center text-gray-400 italic">
                                      No urgent reorders. You're fully stocked!
                                   </td>
                                </tr>
                             )}
                          </tbody>
                       </table>
                    </div>
                 </div>
              </section>

              {/* D. Stockout Soon Section */}
              {stockoutSoonItems.length > 0 && (
                 <section>
                    <div className="flex items-center gap-3 mb-4">
                       <h3 className="text-lg font-black font-notch uppercase text-gray-500">Stockout Soon</h3>
                       <span className="text-[10px] font-bold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{riskCount} SKUs</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                       {stockoutSoonItems.slice(0, 4).map(item => (
                          <div 
                             key={item.id} 
                             onClick={() => onSKUClick(item)}
                             className="bg-white p-4 rounded-xl border border-gray-100 flex justify-between items-center shadow-sm cursor-pointer hover:border-red-200 transition-all"
                          >
                             <div>
                                <p className="text-xs font-black font-notch uppercase mb-1">{item.name}</p>
                                <div className="flex items-center gap-2">
                                   <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                                   <p className="text-[10px] text-gray-400 font-bold uppercase">{item.daysOfCover} days left</p>
                                </div>
                             </div>
                             <div className="text-right">
                                <span className="text-xs font-bold font-notch bg-gray-50 px-2 py-1 rounded border border-gray-100">{item.stockoutDate}</span>
                             </div>
                          </div>
                       ))}
                    </div>
                 </section>
              )}
           </div>

           {/* Right Column (1/3): Summary & History */}
           <div className="space-y-8">
              
              {/* E. What Changed (AI Summary) */}
              <section className="bg-black text-white rounded-30 p-6 shadow-xl relative overflow-hidden group">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-neon/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
                 <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                       <h3 className="text-xl font-black font-notch uppercase">Weekly Digest</h3>
                       {!aiSummary && (
                          <button onClick={onRunAudit} className="text-[9px] font-black uppercase text-neon hover:underline">
                             Generate
                          </button>
                       )}
                    </div>
                    
                    {aiSummary ? (
                       <div className="space-y-3">
                          {aiSummary.split('\n').slice(0, 4).map((line, i) => {
                             const clean = line.replace(/^[-*•]\s*/, '');
                             if(!clean) return null;
                             return (
                                <div key={i} className="flex gap-3 items-start text-sm text-gray-300 leading-snug">
                                   <span className="text-neon mt-1 font-bold">›</span>
                                   <p>{clean}</p>
                                </div>
                             );
                          })}
                       </div>
                    ) : (
                       <p className="text-sm text-gray-500 italic">Run an audit to see what changed since your last report.</p>
                    )}
                 </div>
              </section>

              {/* F. Report History */}
              <section className="bg-white rounded-30 border border-gray-200 p-6 shadow-sm">
                 <h3 className="text-sm font-black font-notch uppercase mb-4 text-gray-400 tracking-wider">Report History</h3>
                 <div className="space-y-1">
                    {reportHistory.length > 0 ? reportHistory.map((report, idx) => (
                       <div key={report.id || idx} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors cursor-default group">
                          <div>
                             <p className="text-xs font-bold font-urbanist text-gray-700">{new Date(report.timestamp || '').toLocaleDateString()}</p>
                             <p className="text-[9px] text-gray-400 uppercase">{new Date(report.timestamp || '').toLocaleTimeString()} • {report.skus.filter(s => s.recommendedAction === StockAction.REORDER).length} Urgent</p>
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-gray-300 group-hover:text-black transition-colors">View</span>
                       </div>
                    )) : (
                       <div className="p-4 text-center text-xs text-gray-400 italic">No history yet.</div>
                    )}
                 </div>
              </section>

              {/* Alert Settings Preview */}
              <section className="bg-gray-50 rounded-30 border border-gray-100 p-6">
                 <h3 className="text-[10px] font-black font-notch uppercase mb-4 text-gray-400 tracking-wider">Alert Config</h3>
                 <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-gray-600">Threshold</span>
                    <span className="text-xs font-black bg-white px-2 py-1 rounded border border-gray-200">14 Days</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-gray-600">Buffer</span>
                    <span className="text-xs font-black bg-white px-2 py-1 rounded border border-gray-200">{assumptions.safetyBuffer} Days</span>
                 </div>
                 <button onClick={onNavigateToSettings} className="w-full mt-4 text-[9px] font-black uppercase text-gray-400 hover:text-black text-center">
                    Edit Rules
                 </button>
              </section>

           </div>
        </div>
      </main>

      {/* Sticky Actions Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 z-50 shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
         <div className="max-w-7xl mx-auto flex justify-between items-center">
             <p className="text-[10px] font-bold uppercase text-gray-400">
               {reorderItems.filter(i => i.status === SKUStatus.ACTIVE).length} Items waiting for action
             </p>
             <button 
                onClick={() => document.getElementById('order-now')?.scrollIntoView({behavior:'smooth'})}
                className="bg-black text-white px-6 py-3 rounded-full font-notch font-black text-xs uppercase hover:scale-105 transition-transform shadow-lg"
             >
                Review Orders
             </button>
         </div>
      </div>

    </div>
  );
};

export default DashboardPage;
