import React, { useState, useEffect } from 'react';
import { InventoryReport } from '../types';
import { generateReportPDF } from '../services/pdfGenerator';

interface ReportPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportData: InventoryReport;
  aiSummary: string | null;
}

const ReportPreviewModal: React.FC<ReportPreviewModalProps> = ({
  isOpen, onClose, reportData, aiSummary
}) => {
  const [summary, setSummary] = useState('');
  const [notes, setNotes] = useState('');
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  useEffect(() => {
    if (aiSummary) setSummary(aiSummary);
  }, [aiSummary]);

  // Generate live preview when content changes
  useEffect(() => {
    if (!isOpen) return;
    
    const timer = setTimeout(() => {
        const doc = generateReportPDF(reportData, summary, notes);
        const blob = doc.output('blob');
        const url = URL.createObjectURL(blob);
        setPdfUrl(url);
    }, 500); // Debounce

    return () => clearTimeout(timer);
  }, [summary, notes, isOpen, reportData]);

  const handleDownload = () => {
    const doc = generateReportPDF(reportData, summary, notes);
    doc.save(`restock_report_${reportData.assumptions.reportDate}.pdf`);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 animate-in fade-in duration-200">
       <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />
       <div className="relative bg-white w-full max-w-6xl h-[90vh] rounded-30 shadow-2xl flex flex-col md:flex-row overflow-hidden">
          
          {/* Left: Editor */}
          <div className="w-full md:w-1/3 flex flex-col border-r border-gray-100 bg-gray-50/50">
             <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white">
                <div>
                   <h2 className="font-notch font-black text-xl uppercase">Edit Report</h2>
                   <p className="text-xs text-gray-400">Customize before export</p>
                </div>
                <button onClick={onClose} className="md:hidden w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center font-bold">✕</button>
             </div>
             
             <div className="flex-grow overflow-y-auto p-6 space-y-6">
                <div>
                   <label className="block text-[10px] font-black font-notch uppercase tracking-widest text-gray-400 mb-2">Executive Summary</label>
                   <textarea
                     value={summary}
                     onChange={(e) => setSummary(e.target.value)}
                     className="w-full bg-white border border-gray-200 rounded-20 p-4 text-sm font-urbanist leading-relaxed focus:outline-none focus:border-black focus:ring-1 focus:ring-black min-h-[300px] resize-none shadow-sm"
                     placeholder="AI Summary..."
                   />
                </div>

                <div>
                   <label className="block text-[10px] font-black font-notch uppercase tracking-widest text-gray-400 mb-2">Add Notes</label>
                   <textarea
                     value={notes}
                     onChange={(e) => setNotes(e.target.value)}
                     placeholder="E.g. Approved for purchase. Send to supplier by Friday."
                     className="w-full bg-white border border-gray-200 rounded-20 p-4 text-sm font-urbanist focus:outline-none focus:border-black focus:ring-1 focus:ring-black min-h-[100px] resize-none shadow-sm"
                   />
                </div>
             </div>

             <div className="p-6 border-t border-gray-100 bg-white">
                <button
                  onClick={handleDownload}
                  className="w-full py-4 rounded-full bg-neon text-black font-black font-notch uppercase text-sm hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-neon/20"
                >
                  Download PDF
                </button>
                <button onClick={onClose} className="w-full mt-3 py-3 rounded-full text-xs font-bold uppercase text-gray-400 hover:text-black transition-colors">
                   Cancel
                </button>
             </div>
          </div>

          {/* Right: Live Preview */}
          <div className="hidden md:flex w-2/3 bg-gray-200 flex-col relative">
             <div className="absolute inset-0 flex items-center justify-center">
                 {pdfUrl ? (
                    <iframe 
                      src={`${pdfUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                      className="w-full h-full" 
                      title="PDF Preview"
                    />
                 ) : (
                    <div className="flex items-center gap-2 text-gray-400">
                       <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                       <span className="font-bold text-sm uppercase">Generating Preview...</span>
                    </div>
                 )}
             </div>
             
             {/* Overlay Close Button for Desktop */}
             <button 
                onClick={onClose} 
                className="absolute top-6 right-6 w-12 h-12 bg-black text-white rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors shadow-lg z-10"
             >
                ✕
             </button>
          </div>

       </div>
    </div>
  );
};

export default ReportPreviewModal;