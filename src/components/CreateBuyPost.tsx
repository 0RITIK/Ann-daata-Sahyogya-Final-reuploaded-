import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { X } from 'lucide-react';

interface BuyPost {
  cropName: string;
  quantity: string;
  price: string;
  description: string;
  location: string;
  contactNumber: string;
  requirements: string;
  stockAvailability: 'High' | 'Medium' | 'Low';
  type: 'buying';
  cropPhoto?: File;
  marketPrice: string;
}

function CreateBuyPost({ onPostCreated, onClose }: { onPostCreated?: () => void; onClose: () => void }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [priceChange, setPriceChange] = useState<number>(0);

  const [formData, setFormData] = useState<BuyPost>({
    cropName: '',
    quantity: '',
    price: '',
    description: '',
    location: user?.state || '',
    contactNumber: user?.mobileNumber || '',
    requirements: '',
    stockAvailability: 'High',
    type: 'buying',
    marketPrice: ''
  });

  const calculatePriceChange = (price: string, marketPrice: string) => {
    if (!price || !marketPrice) {
      setPriceChange(0);
      return;
    }
    
    const priceNum = parseFloat(price);
    const marketPriceNum = parseFloat(marketPrice);
    
    if (!isNaN(priceNum) && !isNaN(marketPriceNum) && marketPriceNum !== 0) {
      const change = ((priceNum - marketPriceNum) / marketPriceNum) * 100;
      setPriceChange(change);
    } else {
      setPriceChange(0);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Special handling for quantity to ensure proper float value
    if (name === 'quantity') {
      // Allow only numbers and decimal point
      if (!/^\d*\.?\d*$/.test(value)) return;
      
      // Prevent multiple decimal points
      if (value.split('.').length > 2) return;
      
      // Limit decimal places to 2
      if (value.includes('.') && value.split('.')[1].length > 2) return;
    }

    // Calculate price change when price or market price changes
    if (name === 'price' || name === 'marketPrice') {
      const newPrice = name === 'price' ? value : formData.price || '';
      const newMarketPrice = name === 'marketPrice' ? value : formData.marketPrice || '';
      calculatePriceChange(newPrice, newMarketPrice);
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('Image size should be less than 5MB');
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        setError('Please upload an image file');
        return;
      }

      setFormData(prev => ({
        ...prev,
        cropPhoto: file
      }));

      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    if (!formData.cropName.trim()) {
      setError('Crop name is required');
      return false;
    }
    
    const quantity = parseFloat(formData.quantity);
    if (isNaN(quantity) || quantity <= 0) {
      setError('Please enter a valid quantity greater than 0');
      return false;
    }
    
    const price = parseFloat(formData.price);
    if (isNaN(price) || price <= 0) {
      setError('Please enter a valid price greater than 0');
      return false;
    }
    
    if (!formData.description.trim()) {
      setError('Description is required');
      return false;
    }
    
    if (!formData.location.trim()) {
      setError('Location is required');
      return false;
    }
    
    if (!formData.contactNumber.trim() || !/^\d{10}$/.test(formData.contactNumber)) {
      setError('Please enter a valid 10-digit contact number');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      const formDataToSend = new FormData();

      // Append the image file first
      if (formData.cropPhoto) {
        const timestamp = Date.now();
        const randomNum = Math.floor(Math.random() * 1000000);
        const fileName = `crop-${timestamp}-${randomNum}.jpg`;
        formDataToSend.append('cropPhoto', formData.cropPhoto, fileName);
      }

      // Ensure all required fields are properly formatted
      const postData = {
        ...formData,
        buyerName: user?.name || '',
        type: 'buying' as const,
        price: parseFloat(formData.price).toString(),
        quantity: parseFloat(formData.quantity).toString(),
        marketPrice: formData.marketPrice ? parseFloat(formData.marketPrice).toString() : '0',
        priceChange: priceChange,
        createdAt: new Date().toISOString(),
        availableSlots: [],
        farmingExperience: 'N/A',
        certificationType: 'N/A',
        farmerName: user?.name || '',
        id: `temp_${Date.now()}`,
        description: formData.description.trim(),
        location: formData.location.trim(),
        contactNumber: formData.contactNumber.trim(),
        requirements: formData.requirements.trim()
      };

      console.log('Sending post data:', postData); // Debug log

      // Append all other fields to FormData
      Object.entries(postData).forEach(([key, value]) => {
        if (key !== 'cropPhoto') {
          if (Array.isArray(value)) {
            formDataToSend.append(key, JSON.stringify(value));
          } else {
            formDataToSend.append(key, value.toString());
          }
        }
      });

      console.log('FormData entries:'); // Debug log
      for (let pair of formDataToSend.entries()) {
        console.log(pair[0], pair[1]);
      }

      const response = await axios.post('http://localhost:5000/api/create-post', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      console.log('Server response:', response.data); // Debug log

      if (response.data.success) {
        setSuccess(true);
        // Reset form
        setFormData({
          cropName: '',
          quantity: '',
          price: '',
          description: '',
          location: user?.state || '',
          contactNumber: user?.mobileNumber || '',
          requirements: '',
          stockAvailability: 'High',
          type: 'buying',
          marketPrice: ''
        });
        setImagePreview(null);
        
        if (onPostCreated) {
          onPostCreated();
        }

        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        setError(response.data.error || 'Failed to create buying post');
      }
    } catch (error: any) {
      console.error('Error creating buying post:', error);
      setError(error.response?.data?.error || 'An error occurred while creating your post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Create a Buying Post</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        
        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-md">
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-4 p-4 bg-green-50 text-green-700 rounded-md">
            Your buying post has been created successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Upload Section */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
            <div className="flex flex-col items-center">
              {imagePreview ? (
                <div className="relative w-full h-48 mb-4">
                  <img
                    src={imagePreview}
                    alt="Crop preview"
                    className="w-full h-full object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview(null);
                      setFormData(prev => ({ ...prev, cropPhoto: undefined }));
                    }}
                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="text-center">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Crop Photo
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                      <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        stroke="currentColor"
                        fill="none"
                        viewBox="0 0 48 48"
                        aria-hidden="true"
                      >
                        <path
                          d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div className="flex text-sm text-gray-600">
                        <label
                          htmlFor="cropPhoto"
                          className="relative cursor-pointer bg-white rounded-md font-medium text-green-600 hover:text-green-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-green-500"
                        >
                          <span>Upload a photo</span>
                          <input
                            id="cropPhoto"
                            name="cropPhoto"
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="sr-only"
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">
                        PNG, JPG, GIF up to 5MB
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Crop Name
              </label>
              <input
                type="text"
                name="cropName"
                value={formData.cropName}
                onChange={handleInputChange}
                required
                className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                placeholder="Enter crop name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity (in quintals)
              </label>
              <input
                type="text"
                name="quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                required
                placeholder="e.g., 10.50"
                className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              />
              <p className="mt-1 text-sm text-gray-500">Enter quantity with up to 2 decimal places</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Market Price per Quintal (₹)
              </label>
              <input
                type="number"
                name="marketPrice"
                value={formData.marketPrice}
                onChange={handleInputChange}
                min="1"
                step="0.01"
                className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                placeholder="Enter current market price"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Offered Price per Quintal (₹)
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                required
                min="1"
                step="0.01"
                className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                placeholder="Enter your offered price"
              />
              {formData.price && formData.marketPrice && (
                <p className={`mt-1 text-sm ${priceChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}% vs market price
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                required
                className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                placeholder="Enter your location"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact Number
              </label>
              <input
                type="tel"
                name="contactNumber"
                value={formData.contactNumber}
                onChange={handleInputChange}
                required
                pattern="[0-9]{10}"
                className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                placeholder="Enter 10-digit mobile number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Stock Availability
              </label>
              <select
                name="stockAvailability"
                value={formData.stockAvailability}
                onChange={handleInputChange}
                className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
              rows={4}
              className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              placeholder="Describe your requirements, quality expectations, etc."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Requirements
            </label>
            <textarea
              name="requirements"
              value={formData.requirements}
              onChange={handleInputChange}
              rows={3}
              className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              placeholder="Any specific requirements or preferences"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateBuyPost; 