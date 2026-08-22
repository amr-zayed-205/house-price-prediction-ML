export type UserMode = 'seller' | 'buyer';

export interface PropertyInput {
  location: string;
  carpet_area: number;
  floor_num: number;
  bathrooms: number;
  balconies: number;
  furnishing: 'Unfurnished' | 'Semi-Furnished' | 'Fully Furnished';
  transaction: 'Resale' | 'New Property';
  ownership: 'Freehold' | 'Leasehold' | 'Co-op Society';
  facing: 'East' | 'North' | 'West' | 'South';
  seller_asking_price?: number;
}

export interface ValuationResult {
  basePrice: number;
  pricePerSqft: number;
  sellerStrategies: {
    quickSale: number;
    balanced: number;
    maxProfit: number;
  };
  buyerAnalysis?: {
    askingPrice: number;
    diffPct: number;
    verdict: 'GREAT_DEAL' | 'FAIR' | 'OVERPRICED';
    suggestedOffer: number;
    inventoryDays: number;
  };
}