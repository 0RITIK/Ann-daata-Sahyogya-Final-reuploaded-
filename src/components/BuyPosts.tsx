import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, X, Plus } from 'lucide-react';
import CreateBuyPost from './CreateBuyPost';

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
  buyerName?: string;
}

interface CartItem extends Post {
  cartQuantity: number;
}

function BuyPosts() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/get-posts');
      const data = await response.json();
      console.log('Raw posts data:', data);
      
      const buyingPosts = data
        .filter((post: any) => post.type === 'buying')
        .map((post: any) => ({
          ...post,
          cropPhoto: post.cropPhoto ? 
            post.cropPhoto.startsWith('http') ? 
              post.cropPhoto : 
              `http://localhost:5000${post.cropPhoto}` : null
        }));
      
      console.log('Formatted buying posts:', buyingPosts);
      setPosts(buyingPosts);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching posts:', error);
      setError('Failed to fetch posts');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [refreshTrigger]);

  const handlePostCreated = () => {
    fetchPosts();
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

  const addToCart = (post: Post) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === post.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.id === post.id
            ? { ...item, cartQuantity: item.cartQuantity + 1 }
            : item
        );
      }
      return [...prevCart, { ...post, cartQuantity: 1 }];
    });
    setShowCart(true);
  };

  const removeFromCart = (postId: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== postId));
  };

  const updateCartQuantity = (postId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(postId);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === postId
          ? { ...item, cartQuantity: quantity }
          : item
      )
    );
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (parseFloat(item.price) * item.cartQuantity), 0);
  };

  const handlePayment = async () => {
    setPaymentLoading(true);
    try {
      const orderResponse = await axios.post('http://localhost:5000/api/payment/create-order', {
        amount: Math.round(getCartTotal() * 100), // Convert to paise
        currency: 'INR',
        receipt: `order_${Date.now()}`,
        notes: {
          items: cart.map(item => ({
            cropName: item.cropName,
            quantity: item.cartQuantity,
            price: item.price
          }))
        }
      });

      if (!orderResponse.data || !orderResponse.data.id) {
        throw new Error('Invalid order response');
      }

      const options = {
        key: 'rzp_test_uP4eVapQyHYMae',
        amount: orderResponse.data.amount,
        currency: orderResponse.data.currency,
        name: 'Ann-daata Sahyogya',
        description: 'Payment for Crop Purchase',
        order_id: orderResponse.data.id,
        prefill: {
          name: user?.name || '',
          contact: user?.mobileNumber || '',
          email: user?.email || ''
        },
        notes: {
          items: cart.map(item => `${item.cropName} (${item.cartQuantity} quintals)`)
        },
        theme: {
          color: '#16a34a'
        },
        handler: async function (response: any) {
          try {
            // First verify the payment
            const verifyResponse = await axios.post('http://localhost:5000/api/payment/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              items: cart.map(item => ({
                cropName: item.cropName,
                quantity: item.cartQuantity,
                price: item.price,
                farmerId: item.id,
                farmerName: item.farmerName
              }))
            });

            if (!verifyResponse.data.success) {
              throw new Error(verifyResponse.data.message || 'Payment verification failed');
            }

            // Record the transaction
            const transactionResponse = await axios.post('http://localhost:5000/api/transactions', {
              items: cart.map(item => ({
                cropName: item.cropName,
                quantity: item.cartQuantity,
                price: item.price,
                status: 'completed',
                farmerId: item.id,
                farmerName: item.farmerName
              })),
              totalAmount: getCartTotal(),
              date: new Date().toISOString(),
              status: 'completed',
              trackingNumber: `TRK${Date.now()}`,
              paymentDetails: {
                transactionId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                amount: getCartTotal(),
                paidAt: new Date().toISOString(),
                status: 'completed'
              },
              buyerId: user?.id,
              buyerName: user?.name
            });

            if (transactionResponse.data.success) {
              alert('Payment successful! Your order has been placed.');
              setCart([]);
              setShowCart(false);
            } else {
              throw new Error(transactionResponse.data.error || 'Failed to record transaction');
            }
          } catch (error: any) {
            console.error('Payment verification/transaction error:', error);
            alert(error.response?.data?.message || error.message || 'Payment verification failed. Please contact support.');
            // Revert the payment if transaction recording fails
            await axios.post('http://localhost:5000/api/payment/revert', {
              razorpay_payment_id: response.razorpay_payment_id
            }).catch(revertError => {
              console.error('Failed to revert payment:', revertError);
            });
          }
        }
      };

      // Create Razorpay instance and open payment modal
      const razorpay = new (window as any).Razorpay(options);
      razorpay.on('payment.failed', function (response: any) {
        console.error('Payment failed:', response.error);
        alert(response.error.description || 'Payment failed. Please try again.');
      });
      razorpay.open();
    } catch (error: any) {
      console.error('Error initiating payment:', error);
      alert(error.response?.data?.error || error.message || 'Error initiating payment. Please try again.');
    } finally {
      setPaymentLoading(false);
    }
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
    <div className="p-6 relative">
      {/* Create Post Button */}
      <button
        onClick={() => setShowCreatePost(true)}
        className="fixed top-32 left-4 z-50 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
      >
        <Plus className="h-5 w-5" />
        <span>Create Your Post</span>
      </button>

      {/* Cart Button */}
      <button
        onClick={() => setShowCart(!showCart)}
        className="fixed top-32 right-4 z-50 bg-green-600 text-white p-3 rounded-full shadow-lg hover:bg-green-700 transition-colors"
      >
        <ShoppingCart className="h-6 w-6" />
        {cart.length > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center">
            {cart.length}
          </span>
        )}
      </button>

      {/* Create Post Modal */}
      {showCreatePost && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 overflow-y-auto">
          <div className="min-h-screen flex items-center justify-center p-4">
            <div className="relative bg-white rounded-lg w-full max-w-4xl">
              <CreateBuyPost 
                onPostCreated={handlePostCreated}
                onClose={() => setShowCreatePost(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Cart Sidebar */}
      {showCart && (
        <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-xl z-40 p-6 overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold">Shopping Cart</h3>
            <button
              onClick={() => setShowCart(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {cart.length === 0 ? (
            <p className="text-gray-500 text-center">Your cart is empty</p>
          ) : (
            <>
              <div className="space-y-4 mb-6">
                {cart.map(item => (
                  <div key={item.id} className="border-b pb-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-medium">{item.cropName}</h4>
                        <p className="text-sm text-gray-500">₹{item.price}/quintal</p>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => updateCartQuantity(item.id, item.cartQuantity - 1)}
                        className="px-2 py-1 border rounded"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        value={item.cartQuantity}
                        onChange={(e) => updateCartQuantity(item.id, parseInt(e.target.value) || 0)}
                        className="w-20 text-center border rounded px-2 py-1"
                        min="1"
                      />
                      <button
                        onClick={() => updateCartQuantity(item.id, item.cartQuantity + 1)}
                        className="px-2 py-1 border rounded"
                      >
                        +
                      </button>
                    </div>
                    <p className="text-right mt-2 font-medium">
                      Total: ₹{(parseFloat(item.price) * item.cartQuantity).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-medium">Total Amount:</span>
                  <span className="text-xl font-bold">₹{getCartTotal().toLocaleString()}</span>
                </div>
                <button
                  onClick={handlePayment}
                  disabled={paymentLoading}
                  className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {paymentLoading ? 'Processing...' : 'Proceed to Payment'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Posts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16">
        {posts.map(post => (
          <div
            key={post.id}
            className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow duration-300"
          >
            <div className="relative h-48">
              {post.cropPhoto ? (
                <img
                  src={post.cropPhoto}
                  alt={post.cropName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                  <span className="text-gray-400">No image available</span>
                </div>
              )}
              <div className="absolute top-2 right-2 flex space-x-2">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getStockAvailabilityColor(
                    post.stockAvailability
                  )}`}
                >
                  {post.stockAvailability}
                </span>
                {post.type && (
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    post.type === 'buying' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {post.type === 'buying' ? 'Buying' : 'Selling'}
                  </span>
                )}
              </div>
            </div>

            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-gray-900">{post.cropName}</h3>
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">₹{post.price}/quintal</p>
                  {post.priceChange && (
                    <p className={`text-sm ${getPriceChangeColor(post.priceChange)}`}>
                      {post.priceChange >= 0 ? '+' : ''}
                      {post.priceChange.toFixed(2)}% vs market
                    </p>
                  )}
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-2">{post.description}</p>

              <div className="grid grid-cols-2 gap-2 text-sm text-gray-500 mb-4">
                <p>Location: {post.location}</p>
                <p>Quantity: {post.quantity} quintals</p>
                {post.type === 'selling' && (
                  <>
                    <p>Experience: {post.farmingExperience}</p>
                    <p>Certification: {post.certificationType || 'N/A'}</p>
                  </>
                )}
              </div>

              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-500">
                  <p>{post.type === 'buying' ? 'Buyer' : 'Farmer'}: {post.type === 'buying' ? post.buyerName : post.farmerName}</p>
                  <p>Contact: {post.contactNumber}</p>
                </div>
                <button
                  onClick={() => addToCart(post)}
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BuyPosts;
