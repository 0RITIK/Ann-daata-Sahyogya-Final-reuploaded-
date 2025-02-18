import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingCart, TrendingUp, TrendingDown } from 'lucide-react';

interface CropPrice {
  success: boolean;
  error: string | null;
  price: number;
  minPrice: number;
  maxPrice: number;
  timestamp: string;
  commodity: string;
  state: string;
  market: string;
  unit: string;
}

interface CartItem {
  commodity: string;
  quantity: number;
  price: number;
  total: number;
  market: string;
  state: string;
}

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

const CropMarketplace: React.FC = () => {
  const [prices, setPrices] = useState<Record<string, CropPrice>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  // Fetch prices for all commodities
  useEffect(() => {
    const fetchAllPrices = async () => {
      setLoading(true);
      try {
        const results: Record<string, CropPrice> = {};
        for (const commodity of commodities) {
          const response = await axios.get<CropPrice>(
            `http://localhost:5000/request?commodity=${encodeURIComponent(commodity)}&state=Karnataka&market=Bangalore`
          );
          results[commodity] = response.data;
        }
        setPrices(results);
        setError(null);
      } catch (err) {
        console.error('Error fetching prices:', err);
        setError('Failed to fetch market prices');
      } finally {
        setLoading(false);
      }
    };

    fetchAllPrices();
    // Refresh prices every 5 minutes
    const interval = setInterval(fetchAllPrices, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const handleQuantityChange = (commodity: string, quantity: number) => {
    setQuantities(prev => ({ ...prev, [commodity]: quantity }));
  };

  const addToCart = (commodity: string) => {
    const quantity = quantities[commodity] || 0;
    if (quantity <= 0) return;

    const price = prices[commodity];
    if (!price) return;

    const newItem: CartItem = {
      commodity,
      quantity,
      price: price.price,
      total: price.price * quantity,
      market: price.market,
      state: price.state
    };

    setCart(prev => {
      const existing = prev.findIndex(item => item.commodity === commodity);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = newItem;
        return updated;
      }
      return [...prev, newItem];
    });

    // Reset quantity
    setQuantities(prev => ({ ...prev, [commodity]: 0 }));
  };

  const removeFromCart = (commodity: string) => {
    setCart(prev => prev.filter(item => item.commodity !== commodity));
  };

  const getTotalAmount = () => {
    return cart.reduce((sum, item) => sum + item.total, 0);
  };

  const handleCheckout = () => {
    const options = {
      key: 'rzp_test_uP4eVapQyHYMae',
      amount: getTotalAmount() * 100, // amount in paisa
      currency: 'INR',
      name: 'Ann-daata Sahyogya',
      description: 'Crop Purchase',
      handler: function(response: any) {
        alert('Payment successful! Payment ID: ' + response.razorpay_payment_id);
        // Clear cart after successful payment
        setCart([]);
        setShowCart(false);
      },
      prefill: {
        name: 'User Name',
        email: 'user@example.com',
        contact: '9999999999'
      },
      theme: {
        color: '#10B981'
      },
      modal: {
        ondismiss: function() {
          console.log('Payment modal closed');
        }
      }
    };

    try {
      const razorpayWindow = new (window as any).Razorpay(options);
      razorpayWindow.open();
    } catch (error) {
      console.error('Error initializing Razorpay:', error);
      alert('Failed to initialize payment. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="text-center">
          <p className="text-gray-600">Loading market prices...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="text-center">
          <p className="text-red-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Crop Marketplace</h1>
        <button
          onClick={() => setShowCart(true)}
          className="relative bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
        >
          <ShoppingCart size={20} />
          Cart
          {cart.length > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">
              {cart.length}
            </span>
          )}
        </button>
      </div>

      {/* Grid of Crop Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {commodities.map(commodity => {
          const price = prices[commodity];
          if (!price) return null;

          const priceChange = ((price.price - price.minPrice) / price.minPrice) * 100;
          const isIncreasing = price.price > price.minPrice;

          return (
            <div key={commodity} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">{commodity}</h2>
                  <div className={`flex items-center ${isIncreasing ? 'text-green-600' : 'text-red-600'}`}>
                    {isIncreasing ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                    <span className="ml-1">{Math.abs(priceChange).toFixed(1)}%</span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <p className="text-gray-600">
                    Price: <span className="font-medium text-gray-900">₹{price.price}/{price.unit}</span>
                  </p>
                  <p className="text-gray-600">
                    Range: <span className="font-medium text-gray-900">₹{price.minPrice} - ₹{price.maxPrice}</span>
                  </p>
                  <p className="text-sm text-gray-500">
                    Market: {price.market}, {price.state}
                  </p>
                </div>

                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    value={quantities[commodity] || 0}
                    onChange={(e) => handleQuantityChange(commodity, parseInt(e.target.value) || 0)}
                    className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    placeholder="Qty"
                  />
                  <button
                    onClick={() => addToCart(commodity)}
                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Shopping Cart</h2>
                <button
                  onClick={() => setShowCart(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="text-gray-500 text-center py-4">Your cart is empty</p>
              ) : (
                <>
                  <div className="space-y-4">
                    {cart.map(item => (
                      <div key={item.commodity} className="flex justify-between items-center border-b pb-4">
                        <div>
                          <h3 className="font-medium">{item.commodity}</h3>
                          <p className="text-sm text-gray-500">
                            {item.quantity} {prices[item.commodity]?.unit} × ₹{item.price}
                          </p>
                          <p className="text-sm text-gray-500">
                            {item.market}, {item.state}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <p className="font-medium">₹{item.total}</p>
                          <button
                            onClick={() => removeFromCart(item.commodity)}
                            className="text-red-600 hover:text-red-700"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 border-t pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-medium">Total Amount:</span>
                      <span className="text-xl font-bold">₹{getTotalAmount()}</span>
                    </div>
                    <button
                      onClick={handleCheckout}
                      className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Proceed to Checkout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CropMarketplace;
