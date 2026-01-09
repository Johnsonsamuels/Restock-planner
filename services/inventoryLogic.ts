
import { SKU, StoreAssumptions, StockAction, ConfidenceScore, SKUStatus } from '../types';

export interface CSVValidationResult {
  validRows: any[];
  errors: { row: number; message: string; data: any }[];
  stats: {
    total: number;
    processed: number;
    skipped: number;
  };
}

export function validateCSV(fileContent: string): CSVValidationResult {
  const lines = fileContent.split('\n');
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  
  const requiredHeaders = ['sku', 'current stock', 'sales']; // Basic check
  const hasRequired = requiredHeaders.every(h => headers.some(header => header.includes(h)));

  const errors: { row: number; message: string; data: any }[] = [];
  const validRows: any[] = [];

  // Very basic mock parser
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const values = line.split(',');
    if (values.length < 3) {
      errors.push({ row: i + 1, message: "Missing columns", data: line });
      continue;
    }

    const sku = values[0];
    const stock = parseInt(values[2]); // Assuming index 2 based on mock header structure
    
    if (!sku) {
      errors.push({ row: i + 1, message: "Missing SKU ID", data: line });
      continue;
    }
    if (isNaN(stock)) {
      errors.push({ row: i + 1, message: "Invalid Stock Value", data: line });
      continue;
    }

    validRows.push({ sku, stock, lineRaw: line });
  }

  return {
    validRows,
    errors,
    stats: {
      total: lines.length - 1,
      processed: validRows.length,
      skipped: errors.length
    }
  };
}

// Deterministic Math for Transparency
export function calculateSKUMetrics(sku: SKU, assumptions: StoreAssumptions): SKU {
  // 1. Determine Velocity based on Seasonality/Promo Flag
  // If seasonal/promo, we force usage of 30d (long term) to avoid 7d spike noise, 
  // or conversely, the user might want to ignore the last 7d spike. 
  // For MVP v1.1 Spec: "Effect: Ignore last 7-day velocity, Fall back to 30-day window"
  
  const effectiveVelocity = sku.isSeasonal ? sku.salesVelocity30d : Math.max(sku.salesVelocity7d, sku.salesVelocity30d);
  
  // 2. Calculate Days of Cover
  // Avoid division by zero
  const daysOfCover = effectiveVelocity > 0 
    ? Math.floor(sku.currentStock / effectiveVelocity) 
    : 999;

  // 3. Calculate Reorder Point & Quantity
  const targetDays = assumptions.leadTime + assumptions.safetyBuffer;
  const reorderPoint = targetDays * effectiveVelocity;
  
  let suggestedQuantity = 0;
  let recommendedAction = StockAction.WATCH;
  let stockoutRisk = 'None';
  
  if (sku.currentStock < reorderPoint) {
    suggestedQuantity = Math.ceil(reorderPoint - sku.currentStock);
    recommendedAction = StockAction.REORDER;
  } else if (daysOfCover > 120) {
    recommendedAction = StockAction.OVERSTOCK;
  }

  // 4. Calculate Stockout Date
  const today = new Date();
  const daysUntilStockout = daysOfCover;
  const stockoutDateObj = new Date(today);
  stockoutDateObj.setDate(today.getDate() + daysUntilStockout);
  const stockoutDate = stockoutDateObj.toISOString().split('T')[0];

  // 5. Determine Risk Label
  if (daysOfCover < assumptions.leadTime) stockoutRisk = 'Critical';
  else if (daysOfCover < targetDays) stockoutRisk = 'High';
  else if (daysOfCover < targetDays * 1.5) stockoutRisk = 'Moderate';

  // 6. Recalculate Confidence (Lightweight)
  let confidence = ConfidenceScore.HIGH;
  // Downgrade if data is old (mock logic) or if variance is huge and not flagged
  const variance = Math.abs(sku.salesVelocity7d - sku.salesVelocity30d) / ((sku.salesVelocity30d || 1));
  if (variance > 0.5 && !sku.isSeasonal) confidence = ConfidenceScore.LOW;
  if (daysOfCover > 300) confidence = ConfidenceScore.MEDIUM; // Long tail prediction is hard

  return {
    ...sku,
    daysOfCover,
    suggestedQuantity,
    recommendedAction,
    stockoutDate,
    stockoutRisk,
    confidence,
    reasonCodes: sku.isSeasonal ? ['Seasonal/Promo Override Active', ...sku.reasonCodes] : sku.reasonCodes
  };
}
