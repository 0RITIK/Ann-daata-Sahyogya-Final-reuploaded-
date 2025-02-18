import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface Post {
  id: string;
  cropName: string;
  quantity: string;
  price: string;
  marketPrice: string;
  priceChange: number;
  description: string;
  location: string;
  contactNumber: string;
  farmerName: string;
  farmingExperience: string;
  certificationType: string;
  availableSlots: string[];
  createdAt: string;
  cropPhoto: string;
  stockAvailability: 'High' | 'Medium' | 'Low';
  type?: 'buying' | 'selling';
}

function BuyPosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/get-posts');
      // Filter only selling posts
      const sellingPosts = response.data.filter((post: Post) => !post.type || post.type === 'selling');
      setPosts(sellingPosts);
    } catch (error) {
      console.error('Error fetching posts:', error);
      setError('Failed to fetch posts');
    } finally {
      setLoading(false);
    }
  };

  const getStockAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'High':
        return 'bg-green-100 text-green-800';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'Low':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriceChangeColor = (change: number) => {
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-red-700 bg-red-50 rounded-md">
        {error}
      </div>
    );
  }

  return (
    <div className="p-6">
      {posts.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">No posts available</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map(post => (
            <div
              key={post.id}
              className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow duration-300"
            >
              <div className="relative h-48">
                <img
                  src={post.cropPhoto}
                  alt={post.cropName}
                  className="w-full h-full object-cover"
                />
                <span
                  className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium ${getStockAvailabilityColor(
                    post.stockAvailability
                  )}`}
                >
                  {post.stockAvailability}
                </span>
              </div>

              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{post.cropName}</h3>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">₹{post.price}/quintal</p>
                    <p
                      className={`text-sm ${getPriceChangeColor(post.priceChange)}`}
                    >
                      {post.priceChange >= 0 ? '+' : ''}
                      {post.priceChange.toFixed(2)}% vs market
                    </p>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-2">{post.description}</p>

                <div className="grid grid-cols-2 gap-2 text-sm text-gray-500 mb-4">
                  <p>Location: {post.location}</p>
                  <p>Quantity: {post.quantity} quintals</p>
                  <p>Experience: {post.farmingExperience}</p>
                  <p>Certification: {post.certificationType || 'N/A'}</p>
                </div>

                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-500">
                    <p>Farmer: {post.farmerName}</p>
                    <p>Contact: {post.contactNumber}</p>
                  </div>
                  <button
                    className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    onClick={() => {
                      // Handle buy action
                      console.log('Buy clicked for post:', post.id);
                    }}
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BuyPosts;
