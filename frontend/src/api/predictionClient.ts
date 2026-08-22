import axios from 'axios';
import type { PropertyInput, ValuationResult } from '../types/prediction';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const predictPropertyPrice = async (data: PropertyInput): Promise<ValuationResult> => {
  try {
    // 1. Adapter: Mapping Frontend Input to Backend API Expected Schema
    const apiPayload = {
      carpet_area_sqft: data.carpet_area,
      floor_num: data.floor_num,
      bathroom_num: data.bathrooms,
      balcony_num: data.balconies,
      // Convert location format to match locations.json (e.g., "New Delhi" -> "new-delhi")
      location_grouped: data.location.toLowerCase().replace(/\s+/g, '-'),
      // Map frontend specific wording to model expected wording
      Furnishing: data.furnishing === 'Fully Furnished' ? 'Furnished' : data.furnishing,
      Transaction: data.transaction,
      Ownership: data.ownership === 'Co-op Society' ? 'Co-operative Society' : data.ownership,
      facing: data.facing
    };

    // 2. Fetch the predicted price from the real ML Model API
    const response = await axios.post(`${API_BASE_URL}/predict`, apiPayload);
    
    // 3. Adapter: Use the real model's price to build the complex ValuationResult
    const base = Math.round(response.data.predicted_price);
    
    // Calculate the rest of your business logic based on the real base price
    const asking = data.seller_asking_price || Math.round(base * 1.13);
    const diffPct = ((asking - base) / base) * 100;

    let verdict: 'GREAT_DEAL' | 'FAIR' | 'OVERPRICED' = 'FAIR';
    if (diffPct < -4) verdict = 'GREAT_DEAL';
    else if (diffPct > 5) verdict = 'OVERPRICED';

    return {
      basePrice: base,
      pricePerSqft: Math.round(base / data.carpet_area),
      sellerStrategies: {
        quickSale: Math.round(base * 0.94),
        balanced: base,
        maxProfit: Math.round(base * 1.07),
      },
      buyerAnalysis: {
        askingPrice: asking,
        diffPct: Number(diffPct.toFixed(1)),
        verdict,
        suggestedOffer: Math.round(base * 0.975),
        inventoryDays: 70,
      },
    };

  } catch (error) {
    console.error("API Prediction failed, falling back to local calculation...", error);
    
    // Fallback Logic in case the backend is down
    let rate = 11500;
    if (data.location === 'Mumbai') rate = 18500;
    if (data.location === 'Thane') rate = 10500;
    if (data.location === 'Pune') rate = 8500;
    if (data.location === 'Bangalore') rate = 9500;

    let base = data.carpet_area * rate;
    if (data.furnishing === 'Fully Furnished') base *= 1.12;
    if (data.furnishing === 'Semi-Furnished') base *= 1.05;
    if (data.transaction === 'New Property') base *= 1.06;
    base = Math.round(base);

    const asking = data.seller_asking_price || Math.round(base * 1.13);
    const diffPct = ((asking - base) / base) * 100;

    let verdict: 'GREAT_DEAL' | 'FAIR' | 'OVERPRICED' = 'FAIR';
    if (diffPct < -4) verdict = 'GREAT_DEAL';
    else if (diffPct > 5) verdict = 'OVERPRICED';

    return {
      basePrice: base,
      pricePerSqft: Math.round(base / data.carpet_area),
      sellerStrategies: {
        quickSale: Math.round(base * 0.94),
        balanced: base,
        maxProfit: Math.round(base * 1.07),
      },
      buyerAnalysis: {
        askingPrice: asking,
        diffPct: Number(diffPct.toFixed(1)),
        verdict,
        suggestedOffer: Math.round(base * 0.975),
        inventoryDays: 70,
      },
    };
  }
};