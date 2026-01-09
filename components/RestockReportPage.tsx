
import React, { useState } from 'react';
import { InventoryReport, SKU, StockAction, ConfidenceScore, SKUStatus } from '../types';
import ReportPreviewModal from './ReportPreviewModal';
import { generateReportPDF } from '../services/pdfGenerator';

interface RestockReportPageProps {
  reportData: InventoryReport;
  aiSummary: string | null;
  onAdjustAssumptions: () => void;
  onSendPOEmails: () => void;
  onSKUClick: (sku: SKU) => void;
  onStatusChange?: (skuId: string, status: SKUStatus) => void;
}

const RestockReportPage: React.FC<RestockReportPageProps> = ({ 
  reportData, 
  aiSummary, 
  onAdjustAssumptions, 
  onSendPOEmails,
  onSKUClick,
  onStatusChange
}) => {
  const { assumptions, skus } = reportData;
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  
  const reorderItems = skus.filter(s => s.recommendedAction === StockAction.REORDER);
  const watchItems = skus.filter(s => s.recommendedAction === StockAction.WATCH);
  const overstockItems = skus.filter(s => s.recommendedAction === StockAction.OVERSTOCK);
  const stockoutSoonItems = skus.filter(s => s.daysOfCover < 14 && s.recommendedAction !== StockAction.REORDER);

  // Calculate unique suppliers
  const uniqueSuppliers = Array.from(new Set(reorderItems.map(item => item.supplier?.name || 'Unknown'))).length;

  const downloadCSV = () => {
    const headers = "SKU,Product,Status,Current Stock,7d Velocity,30d Velocity,Days Cover,Order Qty,Stockout Date,Reason,Confidence\n";
    const rows = skus.map(s => 
      `${s.sku},"${s.name}",${s.status},${s.currentStock},${s.salesVelocity7d},${s.salesVelocity30d},${s.daysOfCover},${s.suggestedQuantity},${s.stockoutDate},"${s.reasonCodes.join('; ')}",${s.confidence}`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `restock_report_${assumptions.reportDate}.csv`;
    link.click();
  };

  const handleDownloadPDF = () => {
    const doc = generateReportPDF(reportData, aiSummary, '');
    doc.save(`restock_report_${assumptions.reportDate}.pdf`);
  };

  const isDataStale = assumptions.lastRun && (new Date().getTime() - new Date(assumptions.lastRun).getTime()) > 86400000;

  return (
    <div className="max-w-7xl mx-auto py-12 px-6 lg:px-10 space-y-16 animate-in fade-in duration-500 pb-32">
      
      {/* 1. Report Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-gray-100 pb-10">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-4xl font-notch font-black uppercase tracking-tight">Weekly Restock Report</h1>
            <span className="bg-neon text-black text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Growth Plan</span>
          </div>
          <div className="flex flex-col gap-1">
             <p className="text-gray-400 font-urbanist uppercase text-xs tracking-widest">
                Generated: {reportData.timestamp ? new Date(reportData.timestamp).toLocaleString() : 'Just Now'}
             </p>
             <p className="text-gray-400 font-urbanist uppercase text-xs tracking-widest flex items-center gap-2">
                Data Freshness: 
                {isDataStale ? (
                   <span className="text-red-500 font-bold">⚠ Older than 24h</span>
                ) : (
                   <span className="text-green-600 font-bold">● Live Sync</span>
                )}
             </p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={downloadCSV} className="bg-light text-black px-6 py-3 rounded-full font-notch font-black text-xs uppercase hover:bg-gray-200 transition-all border border-gray-200">Download CSV</button>
          
          <button 
            onClick={handleDownloadPDF} 
            className="bg-white text-black px-6 py-3 rounded-full font-notch font-black text-xs uppercase hover:bg-gray-50 transition-all border border-black shadow-sm"
          >
            Download PDF
          </button>

          <button onClick={() => setIsPreviewOpen(true)} className="bg-light text-black px-6 py-3 rounded-full font-notch font-black text-xs uppercase hover:bg-gray-200 transition-all border border-gray-200">
             Preview PDF
          </button>
          <button onClick={onSendPOEmails} className="bg-black text-white px-6 py-3 rounded-full font-notch font-black text-xs uppercase hover:bg-gray-800 transition-all">Send PO Emails</button>
        </div>
      </header>

      {/* 2. Executive AI Summary */}
      <section className="bg-black text-white p-10 lg:p-14 rounded-30 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-neon/10 rounded-full blur-3xl -mr-32 -mt-32" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-2 h-8 bg-neon rounded-full" />
            <h2 className="text-3xl font-black font-notch uppercase tracking-tighter">AI Executive Summary</h2>
          </div>
          {aiSummary ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-4">
                 {aiSummary.split('\n').filter(l => l.startsWith('-') || l.startsWith('•')).slice(0, 4).map((line, i) => (
                   <div key={i} className="flex gap-4 items-start">
                     <span className="text-neon font-black">•</span>
                     <p className="font-urbanist text-gray-300 text-lg leading-snug">{line.replace(/^[-•]\s*/, '')}</p>
                   </div>
                 ))}
              </div>
              <div className="bg-white/5 border border-white/10 p-8 rounded-[20px] flex flex-col justify-between">
                <div>
                   <p className="text-[10px] font-black uppercase tracking-widest text-neon mb-4">Urgent Snapshot</p>
                   <p className="text-2xl font-urbanist font-medium leading-tight">
                     {reorderItems.filter(i => i.status === SKUStatus.ACTIVE).length} SKUs require immediate reorder.
                   </p>
                   <p className="text-sm text-gray-400 mt-2">
                      Based on {assumptions.leadTime}d lead time + {assumptions.safetyBuffer}d safety buffer.
                   </p>
                </div>
                <button 
                  onClick={() => document.getElementById('order-now-section')?.scrollIntoView({ behavior: 'smooth' })}
                  className="text-neon font-notch font-black text-xs uppercase underline underline-offset-8 mt-8 text-left hover:text-white transition-colors"
                >
                  View Reorder Plan
                </button>
              </div>
            </div>
          ) : (
            <div className="animate-pulse flex flex-col gap-4">
              <div className="h-4 bg-white/10 rounded w-3/4" />
              <div className="h-4 bg-white/10 rounded w-full" />
              <div className="h-4 bg-white/10 rounded w-5/6" />
            </div>
          )}
        </div>
      </section>

      {/* 3. Order Now — Full Restock Plan */}
      <section id="order-now-section">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <h3 className="font-notch text-3xl font-black uppercase tracking-tight">Order Now</h3>
            <span className="bg-neon text-black px-3 py-1 rounded-full text-xs font-bold">{reorderItems.length}</span>
          </div>
          <button onClick={downloadCSV} className="text-xs font-black font-notch uppercase underline text-gray-400 hover:text-black">Export Table</button>
        </div>
        
        <div className="bg-white rounded-30 border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light border-b border-gray-100">
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-gray-400">SKU / Product</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-gray-400 text-center">Status</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-gray-400 text-center">Velocity</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-gray-400 text-center">Days Cover</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-gray-400 text-center">Suggest Qty</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-gray-400">Logic & Risk</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {reorderItems.map(item => {
                  const runwayPercentage = Math.min((item.daysOfCover / 60) * 100, 100);
                  const runwayColor = item.daysOfCover < 14 ? 'bg-red-500' : item.daysOfCover < 30 ? 'bg-orange-400' : 'bg-neon';
                  const isActive = item.status === SKUStatus.ACTIVE;
                  
                  return (
                    <tr 
                      key={item.id} 
                      className={`hover:bg-gray-50/50 transition-colors group ${!isActive ? 'opacity-50 grayscale bg-gray-50' : ''}`}
                    >
                      <td className="px-6 py-6 cursor-pointer" onClick={() => onSKUClick(item)}>
                        <div className="flex flex-col">
                           <p className="font-black text-sm uppercase font-notch group-hover:text-neon transition-colors">{item.name}</p>
                           <p className="text-[10px] text-gray-400 font-urbanist">{item.sku}</p>
                           {item.isSeasonal && (
                             <span className="text-[9px] bg-purple-100 text-purple-600 px-1.5 py-0.5 rounded w-max mt-1 font-bold uppercase">Seasonal</span>
                           )}
                        </div>
                      </td>
                      <td className="px-6 py-6 text-center">
                        {isActive ? (
                            <span className="inline-block w-2 h-2 rounded-full bg-green-500" title="Active"></span>
                        ) : (
                            <span className="text-[9px] font-black uppercase bg-gray-200 text-gray-500 px-2 py-1 rounded">{item.status}</span>
                        )}
                      </td>
                      <td className="px-6 py-6 text-center font-urbanist text-xs text-gray-500 cursor-pointer" onClick={() => onSKUClick(item)}>
                        {item.salesVelocity7d} / {item.salesVelocity30d}
                      </td>
                      <td className="px-6 py-6 text-center min-w-[120px] cursor-pointer" onClick={() => onSKUClick(item)}>
                        <div className="flex flex-col items-center gap-1">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${item.daysOfCover < 10 ? 'bg-red-100 text-red-600' : 'bg-light text-gray-600'}`}>
                            {item.daysOfCover}d
                          </span>
                          <div className="w-16 h-1 bg-gray-100 rounded-full overflow-hidden">
                             <div className={`h-full ${runwayColor}`} style={{ width: `${runwayPercentage}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-6 text-center bg-black cursor-pointer" onClick={() => onSKUClick(item)}>
                        <div className="flex flex-col items-center">
                          <span className="font-notch font-black text-neon text-lg leading-none">{item.suggestedQuantity}</span>
                          <div className="mt-1 flex flex-col items-center">
                            <span className="text-[9px] font-bold font-urbanist text-white/70 uppercase">Stockout</span>
                            <span className="text-[10px] font-black text-white font-notch uppercase">{item.stockoutDate}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-6 cursor-pointer" onClick={() => onSKUClick(item)}>
                        <div className="flex flex-col gap-1">
                           <div className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${item.confidence === ConfidenceScore.HIGH ? 'bg-neon' : item.confidence === ConfidenceScore.MEDIUM ? 'bg-orange-400' : 'bg-red-400'}`} />
                              <span className="text-xs font-bold font-urbanist">{item.confidence}</span>
                           </div>
                           <p className="text-[9px] text-gray-400 truncate max-w-[150px]">{item.reasonCodes[0]}</p>
                        </div>
                      </td>
                      <td className="px-6 py-6 text-right">
                         {onStatusChange && (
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
                           </div>
                         )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 4. Stockout Soon & 5. Watch List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <section className="bg-red-50/20 p-8 rounded-30 border border-red-50">
           <div className="flex items-center gap-3 mb-6">
              <div className="w-2 h-6 bg-red-500 rounded-full" />
              <h3 className="font-notch text-2xl font-black uppercase text-red-600">Stockout Soon</h3>
           </div>
           {stockoutSoonItems.length > 0 ? (
             <div className="space-y-3">
               {stockoutSoonItems.map(item => (
                 <div key={item.id} onClick={() => onSKUClick(item)} className="bg-white p-5 rounded-[20px] border border-red-100 flex justify-between items-center cursor-pointer hover:border-red-500 transition-colors">
                    <div>
                      <p className="text-xs font-black font-notch uppercase">{item.name}</p>
                      <div className="flex items-center gap-3">
                        <p className="text-[10px] text-red-500 font-bold uppercase">{item.daysOfCover} days remaining</p>
                        <div className="w-12 h-1 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-red-500" style={{ width: `${Math.min((item.daysOfCover/14)*100, 100)}%` }} />
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-gray-400 uppercase font-urbanist leading-none mb-1">Stockout Date</p>
                      <p className="text-xs font-black">{item.stockoutDate}</p>
                    </div>
                 </div>
               ))}
             </div>
           ) : (
             <p className="text-sm text-gray-400 italic font-urbanist">No SKUs are projected to stock out within your alert window.</p>
           )}
        </section>

        <section className="bg-light p-8 rounded-30 border border-gray-100">
           <div className="flex items-center gap-3 mb-6">
              <div className="w-2 h-6 bg-gray-300 rounded-full" />
              <h3 className="font-notch text-2xl font-black uppercase text-gray-500">Watch List</h3>
           </div>
           <p className="text-xs text-gray-400 font-urbanist mb-6 uppercase tracking-wider">
             These SKUs don&apos;t require action yet, but could change if demand shifts.
           </p>
           <div className="space-y-3">
             {watchItems.map(item => (
               <div key={item.id} onClick={() => onSKUClick(item)} className="bg-white p-5 rounded-[20px] border border-gray-200 flex justify-between items-center opacity-70 cursor-pointer hover:opacity-100 hover:border-black transition-all">
                  <div>
                    <p className="text-xs font-black font-notch uppercase">{item.name}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase">{item.daysOfCover} days cover</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-gray-400 uppercase font-urbanist leading-none mb-1">Status</p>
                    <p className="text-xs font-black uppercase text-gray-400">Stable</p>
                  </div>
               </div>
             ))}
           </div>
        </section>
      </div>

      {/* 6. Overstock */}
      <section className="bg-gray-50 p-10 rounded-30 border border-gray-100">
        <div className="flex items-center gap-4 mb-8">
          <h3 className="font-notch text-3xl font-black uppercase tracking-tight text-gray-400">Overstock</h3>
          <span className="bg-black text-white px-3 py-1 rounded-full text-xs font-bold">{overstockItems.length}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {overstockItems.map(item => (
            <div key={item.id} onClick={() => onSKUClick(item)} className="bg-white p-6 rounded-[25px] border border-gray-200 grayscale opacity-60 cursor-pointer hover:grayscale-0 hover:opacity-100 transition-all">
              <p className="font-notch font-black text-sm uppercase mb-1">{item.name}</p>
              <div className="flex justify-between items-end mt-4">
                 <div>
                    <p className="text-[10px] text-gray-400 font-urbanist uppercase mb-1">Days Cover</p>
                    <p className="text-xl font-black font-notch">{item.daysOfCover}</p>
                 </div>
                 <span className="text-[10px] bg-black text-white px-3 py-1 rounded-full font-black uppercase tracking-widest">Excess</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Assumptions & Methodology */}
      <section className="bg-white border border-gray-100 p-10 lg:p-14 rounded-30">
        <h3 className="font-notch text-2xl font-black uppercase mb-10 border-b border-gray-50 pb-6">Assumptions & Methodology</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">Lead Time Used</p>
            <p className="text-3xl font-black font-notch">{assumptions.leadTime} Days</p>
            <p className="text-xs text-gray-400 font-urbanist mt-2 italic leading-relaxed">Assumes time from PO placement to physical warehouse availability.</p>
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">Safety Buffer</p>
            <p className="text-3xl font-black font-notch">{assumptions.safetyBuffer} Days</p>
            <p className="text-xs text-gray-400 font-urbanist mt-2 italic leading-relaxed">Protects against unexpected demand spikes or logistics delays.</p>
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">Sales Windows</p>
            <p className="text-xl font-black font-notch uppercase">7d vs 30d Trailing</p>
            <p className="text-xs text-gray-400 font-urbanist mt-2 italic leading-relaxed">Velocity calculated using both short-term momentum and long-term average.</p>
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">Confidence Metric</p>
            <p className="text-xl font-black font-notch uppercase">Variance Weighted</p>
            <p className="text-xs text-gray-400 font-urbanist mt-2 italic leading-relaxed">Score reflects stability of demand and reliability of historical lead times.</p>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-gray-50">
          <p className="text-[11px] text-gray-400 font-urbanist uppercase tracking-[0.2em] text-center italic">
            "All quantities and dates are calculated deterministically. AI is used only to explain, summarize, and prioritize."
          </p>
        </div>
      </section>

      {/* 9. Final Actions */}
      <section className="flex flex-col sm:flex-row gap-4 justify-center pt-10 pb-20">
        <button onClick={downloadCSV} className="bg-light text-black px-12 py-6 rounded-full font-notch font-black text-xl uppercase border border-gray-200 hover:bg-gray-100 transition-all">Download Full CSV</button>
        <button onClick={() => setIsPreviewOpen(true)} className="bg-light text-black px-12 py-6 rounded-full font-notch font-black text-xl uppercase border border-gray-200 hover:bg-gray-100 transition-all">
           Preview & Export PDF
        </button>
        <button 
          onClick={onSendPOEmails} 
          className="bg-neon text-black px-12 py-6 rounded-full font-notch font-black text-xl uppercase shadow-xl hover:scale-105 transition-all"
        >
          Send {uniqueSuppliers} Supplier Emails
        </button>
        <button onClick={onAdjustAssumptions} className="bg-white text-black px-12 py-6 rounded-full font-notch font-black text-xl uppercase border border-black hover:bg-gray-50 transition-all">Adjust Assumptions</button>
      </section>

      <ReportPreviewModal 
         isOpen={isPreviewOpen} 
         onClose={() => setIsPreviewOpen(false)}
         reportData={reportData}
         aiSummary={aiSummary}
      />

    </div>
  );
};

export default RestockReportPage;
