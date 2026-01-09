
export enum StockAction {
  REORDER = 'REORDER',
  WATCH = 'WATCH',
  OVERSTOCK = 'OVERSTOCK'
}

export enum ConfidenceScore {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export enum SKUStatus {
  ACTIVE = 'Active',
  ORDERED = 'Ordered',
  IGNORED = 'Ignored',
  COVERED = 'Covered'
}

export interface SKU {
  id: string;
  name: string;
  sku: string;
  currentStock: number;
  recommendedAction: StockAction;
  suggestedQuantity: number;
  daysOfCover: number;
  stockoutDate: string;
  salesVelocity7d: number;
  salesVelocity30d: number;
  stockoutRisk: string;
  confidence: ConfidenceScore;
  reasonCodes: string[];
  supplier?: {
    name: string;
    contactEmail: string;
  };
  // New MVP 1.1 Fields
  status: SKUStatus;
  isSeasonal: boolean;
  lastUpdated: string; // ISO String
}

export interface StoreAssumptions {
  leadTime: number; // days
  safetyBuffer: number; // days
  reportDate: string;
  salesWindow?: '7d' | '30d' | 'auto';
  lastRun?: string;
}

export interface InventoryReport {
  id?: string;
  timestamp?: string;
  assumptions: StoreAssumptions;
  skus: SKU[];
  previousReportSummary?: string;
}

export type PageView = 
  | 'landing' 
  | 'pricing' 
  | 'how-it-works' 
  | 'legal'
  | 'auth'
  | 'onboarding'
  | 'dashboard' 
  | 'reports' 
  | 'sku-details'
  | 'settings' 
  | 'billing';

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  limit: string;
  features: string[];
  isPopular?: boolean;
}
