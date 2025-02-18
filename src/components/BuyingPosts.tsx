import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { TrendingUp, TrendingDown, MapPin, User, Calendar } from 'lucide-react';

interface MarketPrice {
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

interface Post {
  id: string;
  seller: string;
  commodity: string;
  quantity: number;
  location: string;
  postedDate: string;
  marketPrice: MarketPrice | null;
}

// Dummy posts data
const DUMMY_POSTS: Post[] = [
  {
    id: '1',
    seller: 'Ramesh Kumar',
    commodity: 'Rice',
    quantity: 1000,
    location: 'Bangalore, Karnataka',
    postedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    marketPrice: null,
  },
  {
    id: '2',
    seller: 'Suresh Patel',
    commodity: 'Wheat',
    quantity: 750,
    location: 'Mysore, Karnataka',
    postedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    marketPrice: null,
  },
  {
    id: '3',
    seller: 'Anita Singh',
    commodity: 'Potato',
    quantity: 500,
    location: 'Hassan, Karnataka',
    postedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    marketPrice: null,
  },
  {
    id: '4',
    seller: 'Mohammed Ali',
    commodity: 'Onion',
    quantity: 300,
    location: 'Hubli, Karnataka',
    postedDate: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    marketPrice: null,
  },
  {
    id: '5',
    seller: 'Lakshmi Devi',
    commodity: 'Tomato',
    quantity: 200,
    location: 'Mangalore, Karnataka',
    postedDate: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    marketPrice: null,
  }
];

const BuyingPosts: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMarketPrices = async () => {
      setLoading(true);
      try {
        const postsWithPrices = await Promise.all(
          DUMMY_POSTS.map(async (post) => {
            try {
              const response = await axios.get<MarketPrice>(
                `http://localhost:5000/market-price?commodity=${encodeURIComponent(post.commodity)}&state=Karnataka&market=Bangalore`
              );
              return { ...post, marketPrice: response.data };
            } catch (err) {
              console.error(`Error fetching price for ${post.commodity}:`, err);
              return post;
            }
          })
        );
        setPosts(postsWithPrices);
        setError(null);
      } catch (err) {
        console.error('Error fetching market prices:', err);
        setError('Failed to fetch market prices');
      } finally {
        setLoading(false);
      }
    };

    fetchMarketPrices();
    // Refresh prices every 5 minutes
    const interval = setInterval(fetchMarketPrices, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 24) {
      return `${diffInHours} hours ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} days ago`;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="text-center">
          <p className="text-gray-600">Loading available posts...</p>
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
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Available Buying Posts</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => {
          const priceChange = post.marketPrice
            ? ((post.marketPrice.price - post.marketPrice.minPrice) / post.marketPrice.minPrice) * 100
            : 0;
          const isIncreasing = priceChange > 0;

          return (
            <div key={post.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">{post.commodity}</h3>
                  {post.marketPrice && (
                    <div className={`flex items-center ${isIncreasing ? 'text-green-600' : 'text-red-600'}`}>
                      {isIncreasing ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                      <span className="ml-1">{Math.abs(priceChange).toFixed(1)}%</span>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center text-gray-600">
                    <User size={18} className="mr-2" />
                    <span>{post.seller}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <MapPin size={18} className="mr-2" />
                    <span>{post.location}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Calendar size={18} className="mr-2" />
                    <span>{formatDate(post.postedDate)}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="space-y-2">
                    <p className="text-gray-600">
                      Quantity: <span className="font-medium text-gray-900">{post.quantity} kg</span>
                    </p>
                    {post.marketPrice && (
                      <>
                        <p className="text-gray-600">
                          Market Price: <span className="font-medium text-gray-900">₹{post.marketPrice.price}/{post.marketPrice.unit}</span>
                        </p>
                        <p className="text-sm text-gray-500">
                          Range: ₹{post.marketPrice.minPrice} - ₹{post.marketPrice.maxPrice}
                        </p>
                      </>
                    )}
                  </div>

                  <button
                    className="mt-4 w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
                    onClick={() => {
                      // Handle contact seller
                      alert(`Contact ${post.seller} for more details about ${post.commodity}`);
                    }}
                  >
                    Contact Seller
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BuyingPosts;
