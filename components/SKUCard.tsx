
import React from 'react';
import { SKU, StockAction, SKUStatus } from '../types';

interface SKUCardProps {
  sku: SKU;
  onOrderClick?: (sku: SKU) => void;
  onDetailClick?: (sku: SKU) => void;
}

const SKUCard: React.FC<SKUCardProps> = ({ sku, onOrderClick, onDetailClick }) => {
  const actionColors = {
    [StockAction.REORDER]: 'bg-neon text-black',
    [StockAction.WATCH]: 'bg-light text-gray-700 border border-gray-200',
    [StockAction.OVERSTOCK]: 'bg-black text-white',
  };

  // Calculate bar width for visual indicator (capped at 60 days for scale)
  const runwayPercentage = Math.min((sku.daysOfCover / 60) * 100, 100);
  const runwayColor = sku.daysOfCover < 14 ? 'bg-red-500' : sku.daysOfCover < 30 ? 'bg-orange-400' : 'bg-neon';

  return (
    <div 
      onClick={() => onDetailClick?.(sku)}
      className="bg-white p-6 rounded-30 border border-gray-100 shadow-sm flex flex-col justify-between h-full group hover:shadow-lg hover:border-neon/20 transition-all duration-300 cursor-pointer"
    >
      <div>
        <div className="flex justify-between items-start mb-4">
          <div className="flex flex-col gap-1">
             <span className={`px-4 py-1 rounded-full text-xs font-bold font-notch uppercase tracking-wider inline-block w-max ${actionColors[sku.recommendedAction]}`}>
               {sku.recommendedAction}
             </span>
             {sku.status !== SKUStatus.ACTIVE && (
               <span className="text-[9px] font-black uppercase text-gray-400 border border-gray-100 px-2 py-0.5 rounded-full w-max">
                 {sku.status}
               </span>
             )}
          </div>
          <span className="text-xs text-gray-400 font-urbanist">{sku.sku}</span>
        </div>
        <h3 className="text-xl font-bold font-notch mb-1 leading-tight">{sku.name}</h3>
        <p className="text-[10px] text-gray-400 font-urbanist uppercase font-bold tracking-widest mb-4">{sku.stockoutRisk} Risk</p>
        
        <div className="grid grid-cols-2 gap-4 mb-2">
          <div className="bg-light p-3 rounded-[20px]">
            <p className="text-[10px] text-gray-400 uppercase font-urbanist">Stockout</p>
            <p className="font-bold text-sm">{sku.stockoutDate}</p>
          </div>
          <div className="bg-light p-3 rounded-[20px] relative overflow-hidden">
            <p className="text-[10px] text-gray-400 uppercase font-urbanist">Days Cover</p>
            <p className="font-bold text-sm">{sku.daysOfCover}d</p>
          </div>
        </div>

        {/* Visual Runway Meter */}
        <div className="mb-6 px-1">
          <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${runwayColor}`} 
              style={{ width: `${runwayPercentage}%` }}
            />
          </div>
          <div className="flex justify-between mt-1">
             <span className="text-[8px] text-gray-300 font-black uppercase">0d</span>
             <span className="text-[8px] text-gray-300 font-black uppercase">60d+</span>
          </div>
        </div>
      </div>

      <div>
        <div className="border-t border-gray-100 pt-4 mb-4">
          <p className="text-[10px] text-gray-400 mb-2 font-urbanist uppercase font-bold tracking-widest">Confidence: <span className="text-black">{sku.confidence}</span></p>
          <div className="flex flex-wrap gap-1">
            {sku.reasonCodes.slice(0, 2).map(reason => (
              <span key={reason} className="text-[9px] bg-gray-50 text-gray-400 px-2 py-0.5 rounded-full border border-gray-100 truncate max-w-[120px]">
                {reason}
              </span>
            ))}
          </div>
        </div>
        
        {sku.recommendedAction === StockAction.REORDER && sku.status === SKUStatus.ACTIVE && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onOrderClick?.(sku);
            }}
            className="w-full bg-neon p-4 rounded-[20px] text-center hover:scale-[1.02] active:scale-95 transition-all shadow-md hover:shadow-neon/20 cursor-pointer"
          >
            <p className="text-[10px] font-bold uppercase tracking-widest text-black opacity-60">Order Quantity</p>
            <p className="text-2xl font-black font-notch">{sku.suggestedQuantity}</p>
          </button>
        )}
      </div>
    </div>
  );
};

export default SKUCard;
