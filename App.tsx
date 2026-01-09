
import React, { useState, useMemo, useEffect } from 'react';
import { mockInventory, mockAssumptions } from './data/mockData';
import { generateRestockReport, generateDashboardSummary, generateSinglePODraft } from './services/geminiService';
import { calculateSKUMetrics } from './services/inventoryLogic';
import { PageView, StockAction, InventoryReport, SKU, StoreAssumptions, SKUStatus } from './types';
import SKUCard from './components/SKUCard';
import RestockReportPage from './components/RestockReportPage';
import SKUDetailDrawer from './components/SKUDetailDrawer';
import AuthPage from './components/AuthPage';
import SettingsPage from './components/SettingsPage';
import LandingPage from './components/LandingPage';
import DashboardPage from './components/DashboardPage';
import OnboardingPage from './components/OnboardingPage';
import PODraftModal from './components/PODraftModal';
import BatchPOModal from './components/BatchPOModal';
import PricingPage from './components/PricingPage';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<PageView>('landing');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  
  // Data State
  const [inventory, setInventory] = useState<SKU[]>(mockInventory);
  const [assumptions, setAssumptions] = useState<StoreAssumptions>(mockAssumptions);
  const [reportHistory, setReportHistory] = useState<InventoryReport[]>([]);

  const [selectedSKU, setSelectedSKU] = useState<SKU | null>(null);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Search state
  const [skuSearchQuery, setSkuSearchQuery] = useState('');

  // PO Draft State
  const [isOrdering, setIsOrdering] = useState(false);
  const [isPoModalOpen, setIsPoModalOpen] = useState(false);
  const [poDraft, setPoDraft] = useState('');
  const [poRecipient, setPoRecipient] = useState('');
  const [poSubjectItem, setPoSubjectItem] = useState('');
  const [poSku, setPoSku] = useState<SKU | null>(null);

  // Batch PO State
  const [isBatchPOModalOpen, setIsBatchPOModalOpen] = useState(false);

  // Re-calculate inventory whenever assumptions or flags change
  useEffect(() => {
     setInventory(prevInv => prevInv.map(sku => calculateSKUMetrics(sku, assumptions)));
  }, [assumptions]);

  const handleRunAudit = async (navigateToReports: boolean = true) => {
    setIsGenerating(true);
    
    // Create Snapshot for History
    const snapshot: InventoryReport = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      assumptions: { ...assumptions, lastRun: new Date().toISOString() },
      skus: [...inventory], // deep copy ideally, but spreading array of objects is okay for MVP state
    };
    
    // Update Assumptions Last Run
    setAssumptions(prev => ({...prev, lastRun: new Date().toISOString()}));

    // Generate specialized dashboard summary if staying on dashboard
    const summary = navigateToReports 
       ? await generateRestockReport(snapshot)
       : await generateDashboardSummary(snapshot);

    setAiSummary(summary);
    setReportHistory(prev => [snapshot, ...prev].slice(0, 5)); // Keep last 5
    setIsGenerating(false);
    
    if (navigateToReports) {
      setCurrentPage('reports');
    }
  };

  const handleSKUStatusChange = (skuId: string, status: SKUStatus) => {
    setInventory(prev => prev.map(s => s.id === skuId ? { ...s, status } : s));
    // Also update selected SKU to reflect change immediately in drawer
    if (selectedSKU && selectedSKU.id === skuId) {
       setSelectedSKU(prev => prev ? { ...prev, status } : null);
    }
  };

  const handleSeasonalToggle = (skuId: string) => {
    setInventory(prev => prev.map(s => {
      if (s.id !== skuId) return s;
      const updated = { ...s, isSeasonal: !s.isSeasonal };
      return calculateSKUMetrics(updated, assumptions); // Recalculate immediately
    }));
    
    // Update selected SKU for immediate feedback
    if (selectedSKU && selectedSKU.id === skuId) {
        setSelectedSKU(prev => {
            if (!prev) return null;
            const updated = { ...prev, isSeasonal: !prev.isSeasonal };
            return calculateSKUMetrics(updated, assumptions);
        });
    }
  };

  const handleAuthSuccess = (email: string) => {
    setIsAuthenticated(true);
    setUserEmail(email);
    setCurrentPage('onboarding');
  };

  const handleOnboardingComplete = (newAssumptions: Partial<StoreAssumptions>) => {
    setAssumptions(prev => ({ ...prev, ...newAssumptions }));
    handleRunAudit(true);
  };

  const handleSKUDetailsClick = () => {
    setCurrentPage('sku-details');
    setSelectedSKU(null); 
    setSkuSearchQuery('');
  };

  const handleOrderClick = async (sku: SKU) => {
    setIsOrdering(true);
    setPoSku(sku);
    try {
       const draft = await generateSinglePODraft(sku, assumptions);
       setPoDraft(draft);
       setPoRecipient(sku.supplier?.contactEmail || '');
       setPoSubjectItem(sku.name);
       setIsPoModalOpen(true);
    } catch (e) {
       console.error(e);
       alert("Failed to draft PO. Please try again.");
    } finally {
       setIsOrdering(false);
    }
  };

  const handleRefineDraft = async (instructions: string): Promise<string> => {
    if (!poSku) return poDraft;
    try {
      const newDraft = await generateSinglePODraft(poSku, assumptions, instructions);
      setPoDraft(newDraft);
      return newDraft;
    } catch (e) {
      console.error(e);
      alert("Failed to refine draft.");
      return poDraft;
    }
  };

  const renderNavbar = () => {
    if (currentPage === 'landing' || currentPage === 'auth' || currentPage === 'onboarding' || currentPage === 'pricing') {
      if (currentPage === 'pricing') {
         return (
           <header className="sticky top-0 z-[150] bg-white/90 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentPage('landing')}>
                 <div className="w-8 h-8 bg-neon rotate-45 flex items-center justify-center">
                    <div className="w-4 h-4 bg-black -rotate-45" />
                 </div>
                 <span className="font-notch font-black text-xl uppercase tracking-tighter">
                    RESTOCK<span className="text-gray-300">PLANNER</span>
                 </span>
              </div>
              <div className="flex items-center gap-4">
                 <button onClick={() => setCurrentPage('auth')} className="text-sm font-bold hover:text-gray-600 transition-colors">Log In</button>
                 <button onClick={() => setCurrentPage('auth')} className="bg-black text-white px-5 py-2 rounded-full font-bold text-xs uppercase hover:bg-gray-800 transition-colors">Get Free Report</button>
              </div>
           </header>
         );
      }
      return null;
    }

    return (
      <header className="sticky top-0 z-[150] bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentPage('landing')}>
          <div className="w-8 h-8 bg-neon rotate-45 flex items-center justify-center">
            <div className="w-4 h-4 bg-black -rotate-45" />
          </div>
          <span className="font-notch font-black text-xl uppercase tracking-tighter">
            RESTOCK<span className="text-gray-300">PLANNER</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-1 bg-light p-1 rounded-full border border-gray-200">
          <button 
            onClick={() => setCurrentPage('dashboard')}
            className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${currentPage === 'dashboard' ? 'bg-black text-white shadow-lg' : 'text-gray-400 hover:text-black'}`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => setCurrentPage('reports')}
            className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${currentPage === 'reports' ? 'bg-black text-white shadow-lg' : 'text-gray-400 hover:text-black'}`}
          >
            Reports
          </button>
          <button 
            onClick={handleSKUDetailsClick}
            className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${currentPage === 'sku-details' ? 'bg-black text-white shadow-lg' : 'text-gray-400 hover:text-black'}`}
          >
            Sku Details
          </button>
          <button 
            onClick={() => setCurrentPage('settings')}
            className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${currentPage === 'settings' ? 'bg-black text-white shadow-lg' : 'text-gray-400 hover:text-black'}`}
          >
            Settings
          </button>
        </nav>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setCurrentPage('pricing')}
            className="bg-light text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full border border-gray-200 hover:bg-gray-200 transition-all"
          >
            Pro Plan
          </button>
          <button 
            onClick={() => setIsAuthenticated(false)}
            className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black"
          >
            Log Out
          </button>
        </div>
      </header>
    );
  };

  const renderDashboard = () => {
    return (
      <DashboardPage 
        inventory={inventory}
        assumptions={assumptions}
        aiSummary={aiSummary}
        isGenerating={isGenerating}
        onRunAudit={() => handleRunAudit(false)} 
        onSKUClick={setSelectedSKU}
        onNavigateToSettings={() => setCurrentPage('settings')}
        onDownloadReport={() => alert('Downloading CSV...')}
        reportHistory={reportHistory}
        onStatusChange={handleSKUStatusChange}
      />
    );
  };
  
  const renderSkuDetailsPage = () => {
    const filteredInventory = inventory.filter(sku => 
      sku.name.toLowerCase().includes(skuSearchQuery.toLowerCase()) || 
      sku.sku.toLowerCase().includes(skuSearchQuery.toLowerCase())
    );

    return (
      <div className="max-w-7xl mx-auto py-12 px-6 animate-in fade-in duration-500">
        <header className="mb-10 flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
           <div>
             <h2 className="text-4xl font-notch font-black uppercase mb-2">All SKU Details</h2>
             <p className="text-gray-400 font-urbanist text-sm uppercase tracking-widest">
               Full inventory audit • {inventory.length} SKUs total
             </p>
           </div>
           
           <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
             <div className="relative w-full md:w-auto">
                <input 
                  type="text" 
                  placeholder="Search name or code..." 
                  value={skuSearchQuery}
                  onChange={(e) => setSkuSearchQuery(e.target.value)}
                  className="bg-white border border-gray-200 rounded-full py-3 px-5 pl-11 text-sm font-urbanist w-full md:w-72 outline-none focus:border-black focus:ring-1 focus:ring-black transition-all shadow-sm placeholder:text-gray-400"
                />
             </div>
           </div>
        </header>
        
        {filteredInventory.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredInventory.map(sku => (
                <SKUCard 
                  key={sku.id} 
                  sku={sku} 
                  onDetailClick={setSelectedSKU} 
                  onOrderClick={handleOrderClick}
                />
              ))}
          </div>
        ) : (
          <div className="text-center py-32 opacity-40">
              <p className="font-notch font-black text-xl uppercase mb-2">No products found</p>
          </div>
        )}
      </div>
    );
  };

  const renderPage = () => {
    if (!isAuthenticated && currentPage !== 'landing' && currentPage !== 'pricing') {
      return <AuthPage onSuccess={handleAuthSuccess} />;
    }

    switch (currentPage) {
      case 'landing':
        return <LandingPage onGetStarted={() => setCurrentPage('auth')} onLogin={() => setCurrentPage('auth')} onViewPricing={() => setCurrentPage('pricing')} />;
      case 'pricing':
        return <PricingPage onGetStarted={() => setCurrentPage('auth')} />;
      case 'onboarding':
        return <OnboardingPage onComplete={handleOnboardingComplete} defaultEmail={userEmail} />;
      case 'dashboard':
        return renderDashboard();
      case 'sku-details':
        return renderSkuDetailsPage();
      case 'reports':
        return (
          <RestockReportPage 
            reportData={{ assumptions, skus: inventory }} 
            aiSummary={aiSummary}
            onAdjustAssumptions={() => setCurrentPage('settings')}
            onSendPOEmails={() => setIsBatchPOModalOpen(true)}
            onSKUClick={setSelectedSKU}
            onStatusChange={handleSKUStatusChange}
          />
        );
      case 'settings':
        return <SettingsPage assumptions={assumptions} onSave={(newAssumptions) => setAssumptions(newAssumptions)} onCancel={() => setCurrentPage('dashboard')} />;
      default:
        return renderDashboard();
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {renderNavbar()}
      <main>
        {renderPage()}
      </main>
      
      <SKUDetailDrawer 
        sku={selectedSKU}
        assumptions={assumptions}
        onClose={() => setSelectedSKU(null)}
        onOrderClick={handleOrderClick}
        onViewDashboard={() => setCurrentPage('dashboard')}
        onViewReport={() => setCurrentPage('reports')}
        isOrdering={isOrdering}
        onStatusChange={handleSKUStatusChange}
        onSeasonalToggle={handleSeasonalToggle}
      />

      <PODraftModal 
        isOpen={isPoModalOpen}
        onClose={() => setIsPoModalOpen(false)}
        draftContent={poDraft}
        recipientEmail={poRecipient}
        skuName={poSubjectItem}
        onRefine={handleRefineDraft}
      />

      <BatchPOModal 
        isOpen={isBatchPOModalOpen}
        onClose={() => setIsBatchPOModalOpen(false)}
        reorderSkus={inventory.filter(s => s.recommendedAction === StockAction.REORDER && s.status === SKUStatus.ACTIVE)}
        assumptions={assumptions}
      />
    </div>
  );
};

export default App;
