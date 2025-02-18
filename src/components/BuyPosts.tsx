import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

declare global {
  interface Window {
    Razorpay: any;
  }
}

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
  cropPhoto?: string;
  availableSlots: string[];
  createdAt: string;
  farmerName: string;
  farmingExperience: string;
  certificationType?: string;
  type?: string;
  stockAvailability?: string;
  minimumOrderQuantity?: string;
  contractDuration?: string;
  permanent?: boolean;
}

interface CartItem {
  postId: string;
  cropName: string;
  quantity: number;
  price: number;
}

function BuyPosts() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [selectedState, setSelectedState] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('');

  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    
    fetchPosts();

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/get-posts');
      setPosts(response.data.filter((post: Post) => post.type === 'buying' || !post.type));
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPosts = posts.filter(post => {
    const matchesFilter = post.cropName.toLowerCase().includes(filter.toLowerCase()) ||
      post.description.toLowerCase().includes(filter.toLowerCase()) ||
      post.location.toLowerCase().includes(filter.toLowerCase());
    const matchesState = !selectedState || post.location === selectedState;
    const matchesCrop = !selectedCrop || post.cropName === selectedCrop;
    return matchesFilter && matchesState && matchesCrop;
  });

  const states = Array.from(new Set(posts.map(post => post.location))).sort();
  const crops = Array.from(new Set(posts.map(post => post.cropName))).sort();

  const addToCart = (post: Post) => {
    const existingItem = cart.find(item => item.postId === post.id);
    if (existingItem) {
      setCart(cart.map(item =>
        item.postId === post.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        postId: post.id,
        cropName: post.cropName,
        quantity: 1,
        price: parseFloat(post.price)
      }]);
    }
  };

  const removeFromCart = (postId: string) => {
    setCart(cart.filter(item => item.postId !== postId));
  };

  const updateQuantity = (postId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(postId);
    } else {
      setCart(cart.map(item =>
        item.postId === postId
          ? { ...item, quantity }
          : item
      ));
    }
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handlePayment = async () => {
    try {
      // Create order on backend
      const response = await axios.post('http://localhost:5000/api/create-order', {
        amount: Math.round(totalAmount * 100), // Convert to paise
        currency: 'INR',
        cart: cart
      });

      const options = {
        key: 'rzp_test_uP4eVapQyHYMae',
        amount: response.data.amount,
        currency: response.data.currency,
        name: 'Ann-daata Sahyogya',
        description: 'Purchase of Agricultural Products',
        order_id: response.data.id,
        handler: async function (response: any) {
          try {
            // Verify payment on backend
            const verification = await axios.post('http://localhost:5000/api/verify-payment', {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              cart: cart
            });

            if (verification.data.success) {
              // Create transaction record
              await axios.post('http://localhost:5000/api/create-transaction', {
                items: cart,
                totalAmount: totalAmount,
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id
              });

              alert('Payment successful! Your order has been placed.');
              setCart([]);
              setShowCart(false);
            }
          } catch (error) {
            console.error('Payment verification failed:', error);
            alert('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone || ''
        },
        theme: {
          color: '#16a34a'
        },
        modal: {
          ondismiss: function() {
            console.log('Payment modal closed');
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (response: any) {
        alert('Payment failed. Please try again.');
        console.error('Payment failed:', response.error);
      });
      razorpay.open();
    } catch (error) {
      console.error('Error initiating payment:', error);
      alert('Could not initiate payment. Please try again.');
    }
  };

  return (
    <div className="container mx-auto px-4">
      {/* Filters */}
      <div className="mb-8 flex flex-wrap gap-4">
        <input
          type="text"
          placeholder="Search crops..."
          className="p-2 border rounded"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <select
          className="p-2 border rounded"
          value={selectedState}
          onChange={(e) => setSelectedState(e.target.value)}
        >
          <option value="">All States</option>
          {states.map(state => (
            <option key={state} value={state}>{state}</option>
          ))}
        </select>
        <select
          className="p-2 border rounded"
          value={selectedCrop}
          onChange={(e) => setSelectedCrop(e.target.value)}
        >
          <option value="">All Crops</option>
          {crops.map(crop => (
            <option key={crop} value={crop}>{crop}</option>
          ))}
        </select>
      </div>

      {/* Cart Button */}
      <button
        className="fixed top-20 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-green-700 transition-colors z-20"
        onClick={() => setShowCart(!showCart)}
      >
        Cart ({cart.length})
      </button>

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-2xl w-full m-4 max-h-[80vh] overflow-y-auto relative">
            <div className="sticky top-0 bg-white pb-4 mb-4 border-b">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Shopping Cart</h2>
                <button
                  className="text-gray-600 hover:text-gray-800"
                  onClick={() => setShowCart(false)}
                >
                  ✕
                </button>
              </div>
            </div>
            
            {cart.length === 0 ? (
              <p>Your cart is empty</p>
            ) : (
              <>
                <div className="space-y-4">
                  {cart.map(item => {
                    const post = posts.find(p => p.id === item.postId);
                    return (
                      <div key={item.postId} className="flex items-center justify-between p-4 border rounded bg-white">
                        <div>
                          <h3 className="font-bold">{item.cropName}</h3>
                          <p>Price: ₹{item.price}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <button
                            className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
                            onClick={() => updateQuantity(item.postId, item.quantity - 1)}
                          >
                            -
                          </button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <button
                            className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
                            onClick={() => updateQuantity(item.postId, item.quantity + 1)}
                          >
                            +
                          </button>
                          <button
                            className="text-red-600 hover:text-red-700"
                            onClick={() => removeFromCart(item.postId)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="sticky bottom-0 bg-white pt-4 mt-4 border-t">
                  <p className="text-xl font-bold">Total: ₹{totalAmount.toFixed(2)}</p>
                  <button 
                    className="w-full mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    onClick={handlePayment}
                    disabled={cart.length === 0}
                  >
                    Proceed to Payment
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Posts Grid */}
      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map(post => (
            <div key={post.id} className="border rounded-lg overflow-hidden shadow-lg">
              {post.cropPhoto && (
                <div className="relative h-48 bg-gray-200">
                  <img
                    src={`http://localhost:5000${post.cropPhoto}`}
                    alt={post.cropName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = '/placeholder-crop.jpg';
                    }}
                  />
                  {post.permanent && (
                    <span className="absolute top-2 right-2 bg-green-600 text-white px-2 py-1 rounded text-sm">
                      Permanent Listing
                    </span>
                  )}
                </div>
              )}
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold">{post.cropName}</h3>
                  <div className="text-right">
                    <p className="text-lg font-semibold">₹{post.price}</p>
                    <p className="text-sm text-gray-600">
                      Market: ₹{post.marketPrice}
                      <span className={`ml-2 ${post.priceChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ({post.priceChange >= 0 ? '+' : ''}{post.priceChange}%)
                      </span>
                    </p>
                  </div>
                </div>
                <p className="text-gray-600 mb-2">{post.description}</p>
                <div className="mb-2">
                  <p className="text-sm">
                    <span className="font-semibold">Location:</span> {post.location}
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold">Quantity:</span> {post.quantity} units
                  </p>
                  {post.stockAvailability && (
                    <div className="flex items-center mt-2">
                      <span className="text-gray-600 mr-2">Stock:</span>
                      <span className={`px-2 py-1 rounded-full text-sm font-medium ${
                        post.stockAvailability === 'High' ? 'bg-green-100 text-green-800' :
                        post.stockAvailability === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {post.stockAvailability}
                      </span>
                    </div>
                  )}
                  {post.minimumOrderQuantity && (
                    <p className="text-sm">
                      <span className="font-semibold">Min. Order:</span> {post.minimumOrderQuantity} units
                    </p>
                  )}
                  {post.contractDuration && (
                    <p className="text-sm">
                      <span className="font-semibold">Contract:</span> {post.contractDuration}
                    </p>
                  )}
                </div>
                <div className="mb-2">
                  <p className="text-sm">
                    <span className="font-semibold">Farmer:</span> {post.farmerName}
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold">Experience:</span> {post.farmingExperience}
                  </p>
                  {post.certificationType && (
                    <p className="text-sm">
                      <span className="font-semibold">Certification:</span> {post.certificationType}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {post.availableSlots.map(slot => (
                    <span key={slot} className="bg-gray-200 px-2 py-1 rounded text-sm">
                      {slot}
                    </span>
                  ))}
                </div>
                <button
                  className="w-full bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors"
                  onClick={() => addToCart(post)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BuyPosts;
