import React, { useState, useEffect } from 'react';

interface PODraftModalProps {
  isOpen: boolean;
  onClose: () => void;
  draftContent: string;
  recipientEmail?: string;
  skuName?: string;
  onRefine: (instructions: string) => Promise<string>;
}

const PODraftModal: React.FC<PODraftModalProps> = ({ isOpen, onClose, draftContent, recipientEmail, skuName, onRefine }) => {
  const [content, setContent] = useState(draftContent);
  const [prompt, setPrompt] = useState('');
  const [isRefining, setIsRefining] = useState(false);

  useEffect(() => {
    setContent(draftContent);
  }, [draftContent]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    alert('Draft copied to clipboard!');
  };

  const handleOpenMail = () => {
    const subject = encodeURIComponent(`Purchase Order: ${skuName || 'Restock'}`);
    const body = encodeURIComponent(content);
    window.open(`mailto:${recipientEmail || ''}?subject=${subject}&body=${body}`);
  };

  const handleRefineClick = async () => {
    if (!prompt.trim()) return;
    setIsRefining(true);
    try {
      const newDraft = await onRefine(prompt);
      setContent(newDraft);
      setPrompt('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsRefining(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full max-w-2xl rounded-30 p-8 shadow-2xl flex flex-col h-[80vh] max-h-[800px]">
        <div className="flex justify-between items-center mb-6 shrink-0">
           <div className="flex items-center gap-3">
              <div className="w-2 h-8 bg-neon rounded-full" />
              <h2 className="font-notch font-black text-2xl uppercase">Purchase Order Draft</h2>
           </div>
           <button onClick={onClose} className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 font-bold transition-colors">✕</button>
        </div>
        
        <textarea
           value={content}
           onChange={(e) => setContent(e.target.value)}
           className="bg-gray-50 p-6 rounded-20 border border-gray-100 flex-grow font-mono text-sm mb-6 text-gray-700 shadow-inner resize-none focus:outline-none focus:border-black focus:ring-1 focus:ring-black/5 transition-all leading-relaxed"
           placeholder="Draft content..."
        />

        <div className="mb-6 flex gap-2 shrink-0">
           <input 
             type="text" 
             value={prompt}
             onChange={(e) => setPrompt(e.target.value)}
             placeholder="Tell AI to change tone, add details, or ask for a discount..."
             className="flex-grow bg-white border border-gray-200 rounded-full px-6 py-3 font-urbanist text-sm outline-none focus:border-neon focus:ring-1 focus:ring-neon transition-all"
             onKeyDown={(e) => e.key === 'Enter' && handleRefineClick()}
           />
           <button 
             onClick={handleRefineClick}
             disabled={isRefining || !prompt.trim()}
             className="bg-black text-white px-6 py-3 rounded-full font-bold text-xs uppercase hover:bg-neon hover:text-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap min-w-[100px]"
           >
             {isRefining ? (
               <div className="flex items-center justify-center gap-2">
                 <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                 <span>Refining</span>
               </div>
             ) : 'Refine'}
           </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 shrink-0">
           <button onClick={handleCopy} className="py-4 rounded-full border border-gray-200 font-black font-notch uppercase text-sm hover:bg-gray-50 hover:border-black transition-all">
              Copy to Clipboard
           </button>
           <button onClick={handleOpenMail} className="py-4 rounded-full bg-neon text-black font-black font-notch uppercase text-sm hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-neon/20">
              Open in Mail App
           </button>
        </div>
      </div>
    </div>
  );
};

export default PODraftModal;