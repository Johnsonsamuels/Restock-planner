
import React from 'react';
import { SKU, StoreAssumptions, StockAction, SKUStatus } from '../types';

interface SKUDetailDrawerProps {
  sku: SKU | null;
  assumptions: StoreAssumptions;
  onClose: () => void;
  onOrderClick: (sku: SKU) => void;
  onViewDashboard: () => void;
  onViewReport: () => void;
  isOrdering?: boolean;
  onStatusChange?: (skuId: string, status: SKUStatus) => void;
  onSeasonalToggle?: (skuId: string) => void;
}

const SKUDetailDrawer: React.FC<SKUDetailDrawerProps> = ({ 
  sku, 
  assumptions, 
  onClose, 
  onOrderClick,
  onViewDashboard,
  onViewReport,
  isOrdering = false,
  onStatusChange,
  onSeasonalToggle
}) => {
  if (!sku) return null;

  const actionColors = {
    [StockAction.REORDER]: 'bg-neon text-black',
    [StockAction.WATCH]: 'bg-light text-gray-700 border border-gray-200',
    [StockAction.OVERSTOCK]: 'bg-black text-white',
  };

  const getRecommendationSummary = (item: SKU) => {
    if (item.status === SKUStatus.ORDERED) return `Marked as Ordered. Stockout risk mitigated.`;
    if (item.status === SKUStatus.IGNORED) return `Marked as Ignored. Alerts suppressed.`;
    if (item.status === SKUStatus.COVERED) return `Marked as Covered. You have stock elsewhere.`;

    if (item.recommendedAction === StockAction.REORDER) {
      return `Reorder now to avoid a stockout in ~${item.daysOfCover} days.`;
    }
    if (item.recommendedAction === StockAction.WATCH) {
      return `No action needed yet—stock is sufficient for the next ${item.daysOfCover} days.`;
    }
    return `You have more stock than needed at current demand levels.`;
  };

  const handleExportData = () => {
    const headers = "SKU,Product,Stock,Velocity7d,Velocity30d,DaysCover,StockoutDate\n";
    const data = `${sku.sku},${sku.name},${sku.currentStock},${sku.salesVelocity7d},${sku.salesVelocity30d},${sku.daysOfCover},${sku.stockoutDate}`;
    const blob = new Blob([headers + data], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sku_audit_${sku.sku}.csv`;
    link.click();
  };

  // Logic Transparency Calculations
  const effectiveVelocity = sku.isSeasonal ? sku.salesVelocity30d : Math.max(sku.salesVelocity7d, sku.salesVelocity30d);
  const targetDays = assumptions.leadTime + assumptions.safetyBuffer;
  const reorderPoint = Math.ceil(targetDays * effectiveVelocity);

  return (
    <div className="fixed top-[80px] inset-x-0 bottom-0 z-[140] flex justify-end animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col rounded-l-30 animate-in slide-in-from-right-full duration-500 overflow-hidden border-l border-gray-100">
        
        {/* 1. Header / SKU Identity */}
        <div className="p-8 border-b border-gray-100 bg-white sticky top-0 z-10 flex justify-between items-start">
          <div className="flex-grow">
            <div className="flex gap-2 mb-3">
              <span className={`px-4 py-1 rounded-full text-[10px] font-black font-notch uppercase tracking-widest inline-block ${actionColors[sku.recommendedAction]}`}>
                {sku.recommendedAction}
              </span>
              <span className="px-4 py-1 rounded-full text-[10px] font-black font-notch uppercase tracking-widest border border-gray-200 text-gray-400 bg-gray-50">
                {sku.confidence} Confidence
              </span>
              {sku.status !== SKUStatus.ACTIVE && (
                <span className="px-4 py-1 rounded-full text-[10px] font-black font-notch uppercase tracking-widest bg-black text-neon">
                  {sku.status}
                </span>
              )}
            </div>
            <h2 className="text-3xl font-notch font-black uppercase leading-[0.85]">{sku.name}</h2>
            <p className="text-[10px] text-gray-400 font-urbanist uppercase tracking-widest mt-3 font-bold">
              SKU: {sku.sku}
            </p>
          </div>
          <button onClick={onClose} className="w-12 h-12 rounded-full bg-light flex items-center justify-center hover:bg-gray-200 transition-colors text-xl">✕</button>
        </div>

        <div className="flex-grow overflow-y-auto p-8 space-y-12 bg-white scroll-smooth pb-40">
          
          {/* 2. Manual Overrides (MVP 1.1) */}
          <section className="bg-gray-50 p-6 rounded-20 border border-gray-200">
             <div className="flex justify-between items-center mb-4">
               <h3 className="text-[10px] font-black font-notch uppercase tracking-widest text-gray-500">Manual Actions</h3>
               <span className="text-[9px] text-gray-400 uppercase">Override AI Recs</span>
             </div>
             <div className="grid grid-cols-3 gap-2 mb-4">
                {[SKUStatus.ACTIVE, SKUStatus.ORDERED, SKUStatus.IGNORED].map((st) => (
                  <button
                    key={st}
                    onClick={() => onStatusChange?.(sku.id, st)}
                    className={`py-2 rounded-lg text-[10px] font-bold uppercase transition-all ${sku.status === st ? 'bg-black text-white shadow-md' : 'bg-white border border-gray-200 text-gray-400 hover:border-gray-400'}`}
                  >
                    {st === SKUStatus.ACTIVE ? 'Reset' : st}
                  </button>
                ))}
             </div>
             
             <label className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={sku.isSeasonal} 
                  onChange={() => onSeasonalToggle?.(sku.id)}
                  className="w-4 h-4 rounded border-gray-300 text-neon focus:ring-neon"
                />
                <div>
                   <span className="block text-xs font-bold text-gray-700 group-hover:text-black">Seasonal / Promo Spike</span>
                   <span className="text-[10px] text-gray-400">Force use of 30-day average velocity</span>
                </div>
             </label>
          </section>

          {/* 3. Recommendation Summary */}
          <section className="space-y-4">
             <h3 className="text-[10px] font-black font-notch uppercase tracking-widest text-gray-400">The Recommendation</h3>
             <p className="text-2xl font-urbanist font-medium leading-tight text-black">
                {getRecommendationSummary(sku)}
             </p>
             <div className="grid grid-cols-2 gap-4">
                <div className="bg-black text-white p-6 rounded-20">
                   <p className="text-[9px] text-gray-500 uppercase font-black mb-1">Suggest Qty</p>
                   <p className="text-3xl font-black font-notch text-neon">{sku.suggestedQuantity || '0'}</p>
                </div>
                <div className="bg-light p-6 rounded-20">
                   <p className="text-[9px] text-gray-400 uppercase font-black mb-1">Days Cover</p>
                   <p className="text-3xl font-black font-notch">{sku.daysOfCover}d</p>
                </div>
             </div>
          </section>

          {/* 4. Logic Transparency Panel (MVP 1.1) */}
          <section className="space-y-6">
            <h3 className="text-[10px] font-black font-notch uppercase tracking-widest text-gray-400 border-b border-gray-100 pb-3">Logic Transparency</h3>
            <div className="bg-white border border-gray-200 rounded-20 p-5 font-mono text-xs space-y-3 text-gray-600">
               <div className="flex justify-between">
                 <span>Velocity Used:</span>
                 <span className="font-bold text-black">{effectiveVelocity.toFixed(1)} / day ({sku.isSeasonal ? '30d' : 'Max 7d/30d'})</span>
               </div>
               <div className="flex justify-between">
                 <span>Target Days:</span>
                 <span className="font-bold text-black">{targetDays} days ({assumptions.leadTime} Lead + {assumptions.safetyBuffer} Buffer)</span>
               </div>
               <div className="flex justify-between border-t border-dashed border-gray-200 pt-2">
                 <span>Reorder Point:</span>
                 <span className="font-bold text-black">{effectiveVelocity.toFixed(1)} × {targetDays} ≈ {reorderPoint} units</span>
               </div>
               <div className="flex justify-between border-t border-gray-200 pt-2 text-black font-bold">
                 <span>Rec. Qty:</span>
                 <span>{reorderPoint} - {sku.currentStock} (Stock) = {Math.max(0, reorderPoint - sku.currentStock)}</span>
               </div>
            </div>
            <p className="text-[10px] text-gray-400 text-center uppercase tracking-widest">
               Deterministic Math • No AI Guesswork
            </p>
          </section>

          {/* 5. Key Inventory Signals */}
          <section className="space-y-6">
            <h3 className="text-[10px] font-black font-notch uppercase tracking-widest text-gray-400 border-b border-gray-100 pb-3">Key Signals</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 border border-gray-100 rounded-20">
                <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Stock on hand</p>
                <p className="text-xl font-black font-notch">{sku.currentStock}</p>
              </div>
              <div className="p-5 border border-gray-100 rounded-20">
                <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Avg sold (7d)</p>
                <p className="text-xl font-black font-notch">{sku.salesVelocity7d}</p>
              </div>
              <div className="p-5 border border-gray-100 rounded-20">
                <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Avg sold (30d)</p>
                <p className="text-xl font-black font-notch">{sku.salesVelocity30d}</p>
              </div>
              <div className="p-5 border border-gray-100 rounded-20">
                <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Status</p>
                <p className="text-xl font-black font-notch uppercase text-neon bg-black inline-block px-2">{sku.status}</p>
              </div>
            </div>
          </section>

          {/* 6. Supplier Actions */}
          {sku.supplier && (
            <section className="p-6 border border-gray-100 rounded-30 bg-gray-50/30">
              <div className="flex justify-between items-center mb-6">
                <div>
                   <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Partner</p>
                   <p className="font-notch font-black uppercase text-lg">{sku.supplier.name}</p>
                </div>
                <button 
                  onClick={() => onOrderClick(sku)}
                  disabled={isOrdering}
                  className="bg-black text-white px-5 py-2 rounded-full font-notch font-black text-[10px] uppercase tracking-widest hover:bg-gray-800 transition-colors disabled:opacity-50"
                >
                  {isOrdering ? '...' : 'Draft PO Email'}
                </button>
              </div>
            </section>
          )}

        </div>

        {/* 7. Footer Actions */}
        <div className="p-8 border-t border-gray-100 bg-white grid grid-cols-1 gap-4 sticky bottom-0 z-20 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
          {sku.recommendedAction === StockAction.REORDER && sku.status === SKUStatus.ACTIVE && (
            <button 
              onClick={() => onOrderClick(sku)}
              disabled={isOrdering}
              className="w-full bg-neon text-black py-6 rounded-full font-notch font-black uppercase text-base tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-neon/20 disabled:opacity-50 disabled:scale-100 flex justify-center items-center gap-2"
            >
              {isOrdering ? 'Drafting PO...' : `Order ${sku.suggestedQuantity} Units`}
            </button>
          )}
          
          <div className="grid grid-cols-2 gap-3">
             <button onClick={() => { onViewDashboard(); onClose(); }} className="bg-light text-gray-500 py-4 rounded-full font-notch font-black text-[10px] uppercase tracking-widest hover:bg-gray-200 hover:text-black transition-all">Back to Dashboard</button>
             <button onClick={() => { onViewReport(); onClose(); }} className="bg-light text-gray-500 py-4 rounded-full font-notch font-black text-[10px] uppercase tracking-widest hover:bg-gray-200 hover:text-black transition-all">View Full Report</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SKUDetailDrawer;
