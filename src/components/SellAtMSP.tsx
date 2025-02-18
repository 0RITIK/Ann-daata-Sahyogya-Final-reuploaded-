import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface Price {
  commodity: string;
  state: string;
  market: string;
  price: number;
}

function SellAtMSP() {
  const [prices, setPrices] = useState<Price[]>([]);
  const [selectedCrop, setSelectedCrop] = useState('');
  const [quantity, setQuantity] = useState('');
  const [state, setState] = useState('');
  const [market, setMarket] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPrices();
  }, []);

  const fetchPrices = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get('http://localhost:5000/api/prices');
      setPrices(response.data);
    } catch (error) {
      console.error('Error fetching prices:', error);
      setError('Unable to fetch prices. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const response = await axios.post('http://localhost:5000/api/sell-msp', {
        crop: selectedCrop,
        quantity,
        state,
        market
      });
      alert('Successfully submitted sell request!');
      setSelectedCrop('');
      setQuantity('');
      setState('');
      setMarket('');
    } catch (error) {
      console.error('Error submitting sell request:', error);
      setError('Error submitting sell request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const uniqueStates = [...new Set(prices.map(price => price.state))];
  const uniqueMarkets = [...new Set(prices.filter(price => price.state === state).map(price => price.market))];
  const uniqueCrops = [...new Set(prices.map(price => price.commodity))];

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Error! </strong>
          <span className="block sm:inline">{error}</span>
          <button
            className="bg-red-500 text-white px-4 py-2 rounded-lg mt-2"
            onClick={fetchPrices}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-6">Sell at Minimum Support Price (MSP)</h2>
      
      {loading && <p className="text-gray-600">Loading...</p>}
      
      <form onSubmit={handleSubmit} className="max-w-lg">
        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Select State</label>
          <select
            value={state}
            onChange={(e) => setState(e.target.value)}
            className="w-full p-2 border rounded-lg"
            required
          >
            <option value="">Select a state</option>
            {uniqueStates.map(state => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Select Market</label>
          <select
            value={market}
            onChange={(e) => setMarket(e.target.value)}
            className="w-full p-2 border rounded-lg"
            required
            disabled={!state}
          >
            <option value="">Select a market</option>
            {uniqueMarkets.map(market => (
              <option key={market} value={market}>{market}</option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Select Crop</label>
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="w-full p-2 border rounded-lg"
            required
          >
            <option value="">Select a crop</option>
            {uniqueCrops.map(crop => (
              <option key={crop} value={crop}>{crop}</option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Quantity (in Quintals)</label>
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full p-2 border rounded-lg"
            required
            min="1"
          />
        </div>

        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400"
          disabled={loading}
        >
          {loading ? 'Submitting...' : 'Submit'}
        </button>
      </form>

      {/* Display current MSP prices */}
      {selectedCrop && state && market && (
        <div className="mt-8">
          <h3 className="text-xl font-semibold mb-4">Current MSP Price</h3>
          {prices
            .filter(price => 
              price.commodity === selectedCrop && 
              price.state === state && 
              price.market === market
            )
            .map(price => (
              <div key={`${price.commodity}-${price.state}-${price.market}`} className="bg-gray-100 p-4 rounded-lg">
                <p className="text-lg font-medium">₹{price.price}/Quintal</p>
                <p className="text-sm text-gray-600">
                  {price.commodity} at {price.market}, {price.state}
                </p>
              </div>
            ))
          }
        </div>
      )}
    </div>
  );
}

export default SellAtMSP;
