export interface MarketPrice {
  commodity: string;
  state: string;
  market: string;
  price: number;
  unit: string;
  date: string;
}

export interface MarketPriceResponse {
  data: MarketPrice[];
  success: boolean;
  message?: string;
}
