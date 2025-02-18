import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface MarketPrice {
  commodity: string;
  state: string;
  market: string;
  price: number;
  unit: string;
  date: string;
}

interface MarketPriceResponse {
  success: boolean;
  data: MarketPrice[];
  message: string;
}

const commonCommodities = [
  'Rice',
  'Wheat',
  'Cotton',
  'Sugarcane',
  'Potato'
];

const states = [
  'Punjab',
  'Haryana',
  'Gujarat',
  'Uttar Pradesh',
  'West Bengal'
];

const cities = {
  'Punjab': ['Amritsar'],
  'Haryana': ['Karnal'],
  'Gujarat': ['Ahmedabad'],
  'Uttar Pradesh': ['Meerut'],
  'West Bengal': ['Kolkata']
};

function MarketPrices() {
  const [selectedCommodity, setSelectedCommodity] = useState(commonCommodities[0]);
  const [selectedState, setSelectedState] = useState(states[0]);
  const [selectedCity, setSelectedCity] = useState(cities[states[0]][0]);
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPrices();
  }, [selectedCommodity, selectedState, selectedCity]);

  const fetchPrices = async () => {
    setLoading(true);
    setError('');
    try {
      const url = `/request?commodity=${encodeURIComponent(selectedCommodity)}&state=${encodeURIComponent(selectedState)}&market=${encodeURIComponent(selectedCity)}`;
      console.log('Fetching prices from:', url);
      
      const response = await axios.get(url);
      console.log('Response:', response.data);
      
      if (response.data.success) {
        setPrices(response.data.data);
        console.log('Prices set:', response.data.data);
      } else {
        setError(response.data.message || 'Failed to fetch market prices');
        console.log('Error from server:', response.data.message);
      }
    } catch (err) {
      console.error('Error fetching prices:', err);
      setError('Failed to fetch market prices. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleStateChange = (newState: string) => {
    setSelectedState(newState);
    setSelectedCity(cities[newState][0]); // Reset city when state changes
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Live Market Prices</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Commodity
          </label>
          <select
            value={selectedCommodity}
            onChange={(e) => setSelectedCommodity(e.target.value)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
          >
            {commonCommodities.map((commodity) => (
              <option key={commodity} value={commodity}>
                {commodity}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            State
          </label>
          <select
            value={selectedState}
            onChange={(e) => handleStateChange(e.target.value)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
          >
            {states.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Market
          </label>
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
          >
            {cities[selectedState].map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-4">Loading...</div>
      ) : error ? (
        <div className="text-red-500 py-4">{error}</div>
      ) : prices.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-300 shadow-sm rounded-lg">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Commodity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">State</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Market</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {prices.map((price, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{price.commodity}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{price.state}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{price.market}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{price.price.toLocaleString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{price.unit}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(price.date).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-4 text-gray-500">No market prices available for the selected criteria.</div>
      )}

      <div className="mt-6 text-right">
        <button
          onClick={fetchPrices}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
        >
          Refresh Prices
        </button>
      </div>
    </div>
  );
}

export default MarketPrices;
