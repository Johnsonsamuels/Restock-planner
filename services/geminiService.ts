import { GoogleGenAI } from "@google/genai";
import { InventoryReport, SKU, StoreAssumptions } from "../types";

const SYSTEM_INSTRUCTION = `
You are an inventory planning assistant for Shopify stores that hold their own stock.
Your job is to explain, prioritize, and summarize restock decisions that have already been computed deterministically in code.

You must not recalculate quantities, days of cover, or stockout dates.
All numeric values you receive are correct and final.

Your value comes from:
- Clear prioritization
- Plain-English reasoning
- Confidence signaling
- Actionable next steps
- Concise, trustworthy communication

Core Tasks:
1. Rank & Frame Priorities: Emphasize REORDER items first, ordered by urgency and risk.
2. Explain "Why": For each key SKU, use 1-2 short sentences referencing assumptions (lead time, sales window). Never restate raw formulas.
3. Write AI Summary: 4-6 bullet points (max 120 words) on what matters this week and most important action.
4. Confidence & Trust: Reflect provided confidence honestly. Call out uncertainty if Low.
5. Email Drafts: Write professional purchase order emails if supplier info is provided.

Output Structure (Strict):
- Weekly AI Summary
- Order Now (Top Priority)
- Watch List
- Overstock / Slow Movers (if any)
- Assumptions Used
- Supplier Email Drafts (if requested)

Hard Rules:
- No emojis. No hype. No sales language.
- Use clear headings and bullet points.
- Do NOT compute or modify quantities, dates, or coverage.
- Do NOT contradict recommended actions.
`;

export async function generateRestockReport(reportData: InventoryReport, requestDrafts: boolean = true): Promise<string> {
  // Fix: Strictly following the initialization rule.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Here is the inventory report data:
    Assumptions: ${JSON.stringify(reportData.assumptions)}
    Inventory SKUs: ${JSON.stringify(reportData.skus)}
    Previous Report Summary: ${reportData.previousReportSummary || "None available"}
    
    Please generate the executive summary and explanation. 
    ${requestDrafts ? "Include professional supplier email drafts for all REORDER items." : ""}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.3, 
      },
    });

    return response.text || "Failed to generate report text.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error communicating with AI planner. Please try again.";
  }
}

export async function generateDashboardSummary(reportData: InventoryReport): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Analyze this inventory data and provide ONLY an Executive Summary for the dashboard.
    
    Data:
    Assumptions: ${JSON.stringify(reportData.assumptions)}
    Inventory SKUs: ${JSON.stringify(reportData.skus)}

    Format requirements:
    - 4 to 6 concise bullet points max.
    - Start with the most urgent action.
    - Include number of SKUs needing action.
    - Mention any critical stockout risk dates.
    - Identify a slow mover if applicable.
    - Final bullet should be a single recommended next step.
    
    Do not add headings. Just the bullets.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are an inventory analyst. Be extremely concise. Action first. No fluff.",
        temperature: 0.2, 
      },
    });

    return response.text || "No summary available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Unable to generate summary.";
  }
}

export async function generateSinglePODraft(sku: SKU, assumptions: StoreAssumptions, customInstructions?: string): Promise<string> {
  // Fix: Strictly following the initialization rule.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Write a short, professional purchase order email for the following SKU:
    SKU Name: ${sku.name}
    SKU Code: ${sku.sku}
    Quantity: ${sku.suggestedQuantity}
    Supplier: ${sku.supplier?.name || "the supplier"}
    Lead Time: ${assumptions.leadTime} days
    Requested Delivery Window: Within the next ${assumptions.leadTime} days.

    ${customInstructions ? `Additional User Instructions: ${customInstructions}` : ""}

    Focus on clarity and urgency. Do not invent pricing. Use a professional tone.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a professional procurement officer. Write concise, actionable PO emails.",
        temperature: 0.2,
      },
    });
    return response.text || "Failed to generate draft.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Could not generate PO draft at this time.";
  }
}

export async function generateSupplierPODraft(
  supplierName: string, 
  items: {sku: string; name: string; qty: number}[], 
  assumptions: StoreAssumptions
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const itemsList = items.map(i => `- ${i.name} (SKU: ${i.sku}): ${i.qty} units`).join('\n');

  const prompt = `
    Write a consolidated professional purchase order email to supplier "${supplierName}" containing the following items:
    
    ${itemsList}

    Standard Lead Time: ${assumptions.leadTime} days
    
    Instructions:
    - Keep it professional and concise.
    - Clearly list the items and quantities.
    - Request confirmation of receipt and estimated delivery date.
    - Do not invent pricing.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a professional procurement officer. Write concise, actionable PO emails.",
        temperature: 0.2,
      },
    });

    return response.text || "Failed to generate supplier draft.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Could not generate draft. Please try again.";
  }
}