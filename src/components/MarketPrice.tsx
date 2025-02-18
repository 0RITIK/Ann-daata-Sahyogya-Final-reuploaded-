import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Sample data for dropdowns (based on common commodities in agmarknet)
const commodities = [
  'Rice',
  'Wheat',
  'Potato',
  'Onion',
  'Tomato',
  'Maize',
  'Soyabean',
  'Green Gram (Moong)'
];

const states = [
  'Karnataka',
  'Maharashtra',
  'Punjab',
  'Uttar Pradesh',
  'Gujarat',
  'Madhya Pradesh',
  'Tamil Nadu',
  'Rajasthan',
  'Bihar',
  'West Bengal'
];

const markets: Record<string, string[]> = {
  Karnataka: ['Bangalore', 'Mysore', 'Hubli', 'Belgaum', 'Gulbarga'],
  Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Kolhapur'],
  Punjab: ['Amritsar', 'Ludhiana', 'Jalandhar', 'Patiala', 'Bathinda'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Varanasi', 'Agra', 'Meerut'],
  Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar'],
  'Madhya Pradesh': ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Trichy'],
  Rajasthan: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer'],
  Bihar: ['Patna', 'Gaya', 'Muzaffarpur', 'Bhagalpur', 'Darbhanga'],
  'West Bengal': ['Kolkata', 'Howrah', 'Asansol', 'Durgapur', 'Siliguri']
};

interface PriceData {
  success: boolean;
  error: string | null;
  price: number | null;
  minPrice?: number;
  maxPrice?: number;
  timestamp: string;
  commodity?: string;
  state?: string;
  market?: string;
  unit?: string;
}

const MarketPrice: React.FC = () => {
  const [commodity, setCommodity] = useState(commodities[0]);
  const [state, setState] = useState(states[0]);
  const [market, setMarket] = useState(markets[states[0]][0]);
  const [priceData, setPriceData] = useState<PriceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPriceData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log(`Fetching price for ${commodity} in ${market}, ${state}`);
        const response = await axios.get<PriceData>(
          `http://localhost:5000/market-price?commodity=${encodeURIComponent(commodity)}&state=${encodeURIComponent(state)}&market=${encodeURIComponent(market)}`
        );

        console.log('API Response:', response.data);
        
        if (!response.data.success) {
          throw new Error(response.data.error || 'Failed to fetch price data');
        }

        setPriceData(response.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching market price:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch market price data');
        setPriceData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchPriceData();
  }, [commodity, state, market]);

  // Update market when state changes
  useEffect(() => {
    setMarket(markets[state][0]);
  }, [state]);

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newState = e.target.value;
    setState(newState);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-semibold mb-4">Market Price Information</h2>
      
      {/* Dropdown Selection Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label htmlFor="commodity" className="block text-sm font-medium text-gray-700 mb-1">
            Select Commodity
          </label>
          <select
            id="commodity"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            value={commodity}
            onChange={(e) => setCommodity(e.target.value)}
          >
            {commodities.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
            Select State
          </label>
          <select
            id="state"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            value={state}
            onChange={handleStateChange}
          >
            {states.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="market" className="block text-sm font-medium text-gray-700 mb-1">
            Select Market
          </label>
          <select
            id="market"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            value={market}
            onChange={(e) => setMarket(e.target.value)}
          >
            {markets[state].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Price Display Section */}
      {loading ? (
        <div className="text-center py-4">
          <p className="text-gray-600">Loading market price data...</p>
        </div>
      ) : error ? (
        <div className="text-center py-4 bg-red-50 rounded-md">
          <p className="text-red-500">{error}</p>
        </div>
      ) : priceData && priceData.price ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-md">
          <div className="space-y-2">
            <p className="text-gray-600">Selected Commodity: <span className="font-medium">{priceData.commodity}</span></p>
            <p className="text-gray-600">Selected State: <span className="font-medium">{priceData.state}</span></p>
            <p className="text-gray-600">Selected Market: <span className="font-medium">{priceData.market}</span></p>
          </div>
          <div className="space-y-2">
            <p className="text-gray-600">Current Price: <span className="font-medium text-green-600">₹{priceData.price}/{priceData.unit}</span></p>
            {priceData.minPrice && priceData.maxPrice && (
              <>
                <p className="text-gray-600">Price Range: <span className="font-medium">₹{priceData.minPrice} - ₹{priceData.maxPrice}</span></p>
              </>
            )}
            <p className="text-gray-600">Last Updated: <span className="font-medium">{new Date(priceData.timestamp).toLocaleString()}</span></p>
          </div>
        </div>
      ) : (
        <div className="text-center py-4">
          <p className="text-gray-600">No price data available</p>
        </div>
      )}
    </div>
  );
};

export default MarketPrice;
