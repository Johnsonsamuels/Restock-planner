
import { SKU, StockAction, ConfidenceScore, StoreAssumptions, SKUStatus } from '../types';

export const mockAssumptions: StoreAssumptions = {
  leadTime: 12,
  safetyBuffer: 5,
  reportDate: '2023-11-20',
  lastRun: new Date().toISOString(),
};

export const mockInventory: SKU[] = [
  {
    id: '1',
    name: 'Midnight Ceramic Mug',
    sku: 'MUG-M-001',
    currentStock: 15,
    recommendedAction: StockAction.REORDER,
    suggestedQuantity: 250,
    daysOfCover: 8,
    stockoutDate: '2023-11-28',
    salesVelocity7d: 14.5,
    salesVelocity30d: 12.2,
    stockoutRisk: 'Critical',
    confidence: ConfidenceScore.HIGH,
    reasonCodes: ['Sales spike (7d > 30d)', 'Lead time risk'],
    supplier: {
      name: 'Global Potteries Inc.',
      contactEmail: 'orders@globalpotteries.com'
    },
    status: SKUStatus.ACTIVE,
    isSeasonal: false,
    lastUpdated: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Organic Cotton Tote',
    sku: 'BAG-OCT-02',
    currentStock: 120,
    recommendedAction: StockAction.WATCH,
    suggestedQuantity: 0,
    daysOfCover: 22,
    stockoutDate: '2023-12-12',
    salesVelocity7d: 5.2,
    salesVelocity30d: 6.8,
    stockoutRisk: 'Moderate',
    confidence: ConfidenceScore.MEDIUM,
    reasonCodes: ['Slowed velocity', 'Lead time buffer healthy'],
    supplier: {
      name: 'EcoTextiles Ltd.',
      contactEmail: 'contact@ecotextiles.co.uk'
    },
    status: SKUStatus.ACTIVE,
    isSeasonal: false,
    lastUpdated: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Bamboo Desk Organizer',
    sku: 'DSK-B-88',
    currentStock: 400,
    recommendedAction: StockAction.OVERSTOCK,
    suggestedQuantity: 0,
    daysOfCover: 180,
    stockoutDate: '2024-05-18',
    salesVelocity7d: 0.5,
    salesVelocity30d: 1.1,
    stockoutRisk: 'None',
    confidence: ConfidenceScore.HIGH,
    reasonCodes: ['Low velocity', 'Excess holdings'],
    supplier: {
      name: 'SustainBuild Supply',
      contactEmail: 'sales@sustainbuild.com'
    },
    status: SKUStatus.ACTIVE,
    isSeasonal: false,
    lastUpdated: new Date().toISOString(),
  },
  {
    id: '4',
    name: 'Leather Notebook - Tan',
    sku: 'NTB-L-TN',
    currentStock: 80,
    recommendedAction: StockAction.REORDER,
    suggestedQuantity: 100,
    daysOfCover: 10,
    stockoutDate: '2023-11-30',
    salesVelocity7d: 8.0,
    salesVelocity30d: 7.5,
    stockoutRisk: 'High',
    confidence: ConfidenceScore.LOW,
    reasonCodes: ['Impending stockout', 'High demand uncertainty'],
    supplier: {
      name: 'Heritage Leathers',
      contactEmail: 'orders@heritageleathers.com'
    },
    status: SKUStatus.ACTIVE,
    isSeasonal: false,
    lastUpdated: new Date().toISOString(),
  }
];
