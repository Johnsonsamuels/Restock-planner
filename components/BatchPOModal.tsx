import React, { useState, useEffect } from 'react';
import { SKU, StoreAssumptions } from '../types';
import { generateSupplierPODraft } from '../services/geminiService';

interface BatchPOModalProps {
  isOpen: boolean;
  onClose: () => void;
  reorderSkus: SKU[];
  assumptions: StoreAssumptions;
}

interface SupplierGroup {
  name: string;
  email: string;
  items: SKU[];
}

const BatchPOModal: React.FC<BatchPOModalProps> = ({ isOpen, onClose, reorderSkus, assumptions }) => {
  const [groups, setGroups] = useState<SupplierGroup[]>([]);
  const [selectedSupplierIndex, setSelectedSupplierIndex] = useState<number>(0);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [isGenerating, setIsGenerating] = useState(false);

  // Group SKUs by supplier when modal opens or SKUs change
  useEffect(() => {
    if (reorderSkus.length === 0) return;

    const grouped: Record<string, SupplierGroup> = {};
    
    reorderSkus.forEach(sku => {
      const supplierName = sku.supplier?.name || 'Unknown Supplier';
      const supplierEmail = sku.supplier?.contactEmail || '';
      
      if (!grouped[supplierName]) {
        grouped[supplierName] = {
          name: supplierName,
          email: supplierEmail,
          items: []
        };
      }
      grouped[supplierName].items.push(sku);
    });

    setGroups(Object.values(grouped));
    setSelectedSupplierIndex(0);
  }, [reorderSkus]);

  // Handle generation for a specific supplier
  const handleGenerateDraft = async (index: number) => {
    const supplier = groups[index];
    if (!supplier) return;

    setIsGenerating(true);
    try {
      const itemsPayload = supplier.items.map(i => ({
        sku: i.sku,
        name: i.name,
        qty: i.suggestedQuantity
      }));
      
      const text = await generateSupplierPODraft(supplier.name, itemsPayload, assumptions);
      setDrafts(prev => ({ ...prev, [supplier.name]: text }));
    } catch (e) {
      console.error(e);
      alert('Failed to generate draft.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    const currentSupplier = groups[selectedSupplierIndex];
    const text = drafts[currentSupplier?.name];
    if (text) {
      navigator.clipboard.writeText(text);
      alert('Draft copied to clipboard!');
    }
  };

  const handleOpenMail = () => {
    const currentSupplier = groups[selectedSupplierIndex];
    const text = drafts[currentSupplier?.name];
    if (!text) return;
    
    const subject = encodeURIComponent(`Purchase Order: ${currentSupplier.name} - ${new Date().toLocaleDateString()}`);
    const body = encodeURIComponent(text);
    window.open(`mailto:${currentSupplier.email}?subject=${subject}&body=${body}`);
  };

  if (!isOpen) return null;

  const currentGroup = groups[selectedSupplierIndex];
  const currentDraft = currentGroup ? drafts[currentGroup.name] : '';

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white w-full max-w-5xl h-[85vh] rounded-30 shadow-2xl flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Sidebar: Suppliers */}
        <div className="w-full md:w-1/3 bg-gray-50 border-r border-gray-100 flex flex-col">
          <div className="p-6 border-b border-gray-100 bg-white">
            <h2 className="font-notch font-black text-xl uppercase">Supplier List</h2>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wide">{groups.length} Partners to Contact</p>
          </div>
          
          <div className="flex-grow overflow-y-auto p-4 space-y-3">
            {groups.map((group, idx) => (
              <div 
                key={idx}
                onClick={() => setSelectedSupplierIndex(idx)}
                className={`p-4 rounded-20 cursor-pointer border transition-all ${
                  selectedSupplierIndex === idx 
                    ? 'bg-white border-black shadow-lg ring-1 ring-black' 
                    : 'bg-white border-gray-100 hover:border-gray-300'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-sm uppercase font-notch truncate max-w-[180px]">{group.name}</h3>
                  {drafts[group.name] && <span className="w-2 h-2 bg-neon rounded-full" title="Draft Ready" />}
                </div>
                <p className="text-xs text-gray-500 mb-2">{group.items.length} Items to Order</p>
                <div className="flex flex-wrap gap-1">
                  {group.items.slice(0, 3).map(item => (
                    <span key={item.id} className="text-[9px] bg-gray-100 px-1.5 py-0.5 rounded text-gray-500 truncate max-w-[80px]">
                      {item.sku}
                    </span>
                  ))}
                  {group.items.length > 3 && <span className="text-[9px] text-gray-400">+{(group.items.length - 3)}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Content: Draft Area */}
        <div className="w-full md:w-2/3 flex flex-col bg-white relative">
           <button onClick={onClose} className="absolute top-6 right-6 w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 font-bold transition-colors z-10">✕</button>

           {currentGroup ? (
             <>
               <div className="p-8 border-b border-gray-100 pb-6">
                 <h3 className="font-notch font-black text-2xl uppercase mb-1">{currentGroup.name}</h3>
                 <p className="text-sm text-gray-400 font-urbanist">{currentGroup.email || 'No email address on file'}</p>
               </div>

               <div className="flex-grow p-8 bg-gray-50/30 overflow-y-auto">
                 {currentDraft ? (
                   <textarea
                     readOnly
                     value={currentDraft}
                     className="w-full h-full bg-white p-6 rounded-20 border border-gray-100 shadow-sm font-mono text-sm leading-relaxed outline-none resize-none"
                   />
                 ) : (
                   <div className="h-full flex flex-col items-center justify-center text-center opacity-60">
                     <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-2xl">✉️</div>
                     <p className="font-bold text-lg mb-2">Ready to Draft</p>
                     <p className="text-sm max-w-xs mb-6">Generate a professional email consolidating {currentGroup.items.length} items for this supplier.</p>
                     <button 
                       onClick={() => handleGenerateDraft(selectedSupplierIndex)}
                       disabled={isGenerating}
                       className="bg-black text-white px-8 py-3 rounded-full font-black font-notch text-sm uppercase hover:scale-105 transition-transform"
                     >
                       {isGenerating ? 'Writing...' : 'Generate Email Draft'}
                     </button>
                   </div>
                 )}
               </div>

               {currentDraft && (
                 <div className="p-6 border-t border-gray-100 bg-white flex gap-4">
                    <button onClick={handleCopy} className="flex-1 py-4 rounded-full border border-gray-200 font-black font-notch uppercase text-sm hover:bg-gray-50 hover:border-black transition-all">
                        Copy Text
                    </button>
                    <button onClick={handleOpenMail} className="flex-1 py-4 rounded-full bg-neon text-black font-black font-notch uppercase text-sm hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-neon/20">
                        Open Mail App
                    </button>
                 </div>
               )}
             </>
           ) : (
             <div className="flex items-center justify-center h-full text-gray-400">
               <p>Select a supplier to start.</p>
             </div>
           )}
        </div>

      </div>
    </div>
  );
};

export default BatchPOModal;