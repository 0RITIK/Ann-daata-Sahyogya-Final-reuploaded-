import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

interface MSPCrop {
  crop: string;
  price: number;
  season: string;
  state: string;
  status: 'draft' | 'published';
}

interface User {
  id: string;
  name: string;
  mobileNumber?: string;
  email?: string;
  userType: 'BUYER_SELLER' | 'GOVERNMENT';
  state?: string;
  address?: string;
  village?: string;
  district?: string;
  pincode?: string;
}

interface SellRequest {
  cropName: string;
  quantity: number;
  farmerName: string;
  farmerId: string;
  contactNumber: string;
  location: {
    address: string;
    village: string;
    district: string;
    state: string;
    pincode: string;
  };
  requestDate: string;
}

interface ProcurementRequest {
  id: string;
  cropName: string;
  quantity: number;
  farmerName: string;
  contactNumber: string;
  location: string;
  requestDate: string;
  status: 'pending' | 'in_process' | 'approved' | 'rejected';
  verificationNotes?: string;
  verifiedBy?: string;
  verificationDate?: string;
}

function SellAtMSP() {
  const { user } = useAuth();
  const [crops, setCrops] = useState<MSPCrop[]>([]);
  const [selectedCrop, setSelectedCrop] = useState('');
  const [quantity, setQuantity] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [mspPrice, setMSPPrice] = useState<number | null>(null);
  const [requests, setRequests] = useState<ProcurementRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [locationDetails, setLocationDetails] = useState({
    address: user?.address || '',
    village: '',
    district: '',
    state: user?.state || '',
    pincode: user?.pincode || ''
  });

  useEffect(() => {
    const fetchMSPCrops = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/msp-declarations');
        // Filter only published MSP declarations
        const publishedCrops = response.data.filter((crop: MSPCrop) => crop.status === 'published');
        setCrops(publishedCrops);
      } catch (error) {
        console.error('Error fetching MSP crops:', error);
      }
    };

    fetchMSPCrops();
    fetchProcurementRequests();
  }, []);

  const fetchProcurementRequests = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/procurement-requests');
      setRequests(response.data.filter((req: ProcurementRequest) => req.farmerName === user?.name));
    } catch (error) {
      console.error('Error fetching procurement requests:', error);
    } finally {
      setLoadingRequests(false);
    }
  };

  const handleCropSelect = (cropName: string) => {
    setSelectedCrop(cropName);
    const crop = crops.find(c => c.crop === cropName);
    setMSPPrice(crop ? crop.price : null);
  };

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLocationDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    if (!selectedCrop || !quantity || parseFloat(quantity) <= 0) {
      setError('Please fill in all required fields with valid values');
      setLoading(false);
      return;
    }

    // Validate location details
    if (!locationDetails.address || !locationDetails.village || !locationDetails.district || 
        !locationDetails.state || !locationDetails.pincode) {
      setError('Please fill in all location details');
      setLoading(false);
      return;
    }

    try {
      const sellRequest: SellRequest = {
        cropName: selectedCrop,
        quantity: parseFloat(quantity),
        farmerName: user?.name || '',
        farmerId: user?.id || '',
        contactNumber: user?.mobileNumber || '',
        location: locationDetails,
        requestDate: new Date().toISOString()
      };

      const response = await axios.post('http://localhost:5000/api/procurement-requests', sellRequest);

      if (response.data.success) {
        setSuccess(true);
        setSelectedCrop('');
        setQuantity('');
        setMSPPrice(null);
        fetchProcurementRequests(); // Refresh the list after successful submission
      } else {
        setError('Failed to submit selling request');
      }
    } catch (error) {
      console.error('Error submitting sell request:', error);
      setError('An error occurred while submitting your request');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'in_process':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Sell at Minimum Support Price (MSP)</h2>
        
        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-md">
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-4 p-4 bg-green-50 text-green-700 rounded-md">
            Your selling request has been submitted successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Crop
            </label>
            <select
              value={selectedCrop}
              onChange={(e) => handleCropSelect(e.target.value)}
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              required
            >
              <option value="">Select a crop</option>
              {crops.map((crop) => (
                <option key={crop.crop} value={crop.crop}>
                  {crop.crop} - ₹{crop.price}/quintal
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quantity (in quintals)
            </label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              min="0.01"
              step="0.01"
              placeholder="Enter quantity (e.g., 10.5)"
              className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              required
            />
          </div>

          {/* Location Details */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Location Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Street Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={locationDetails.address}
                  onChange={handleLocationChange}
                  className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Village/Town
                </label>
                <input
                  type="text"
                  name="village"
                  value={locationDetails.village}
                  onChange={handleLocationChange}
                  className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  District
                </label>
                <input
                  type="text"
                  name="district"
                  value={locationDetails.district}
                  onChange={handleLocationChange}
                  className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State
                </label>
                <input
                  type="text"
                  name="state"
                  value={locationDetails.state}
                  onChange={handleLocationChange}
                  className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pincode
                </label>
                <input
                  type="text"
                  name="pincode"
                  value={locationDetails.pincode}
                  onChange={handleLocationChange}
                  pattern="[0-9]{6}"
                  title="Please enter a valid 6-digit pincode"
                  className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Order Summary */}
          {mspPrice && quantity && (
            <div className="p-4 bg-gray-50 rounded-md">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Order Summary</h3>
              <div className="space-y-2">
                <p>MSP Rate: ₹{mspPrice}/quintal</p>
                <p>Quantity: {quantity} quintals</p>
                <p className="text-lg font-semibold">
                  Total Value: ₹{(mspPrice * parseFloat(quantity)).toLocaleString()}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              * The government will verify your request and contact you for procurement
            </p>
            <button
              type="submit"
              disabled={loading}
              className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>

      {/* Procurement Requests */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Your Procurement Requests</h2>
        
        {loadingRequests ? (
          <div className="flex justify-center items-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          </div>
        ) : requests.length === 0 ? (
          <p className="text-center text-gray-500">No procurement requests found</p>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <div
                key={request.id}
                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-lg">{request.cropName}</h3>
                    <p className="text-gray-600">Quantity: {request.quantity.toFixed(2)} quintals</p>
                    <p className="text-gray-600">
                      Submitted: {new Date(request.requestDate).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                      request.status
                    )}`}
                  >
                    {request.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                
                {request.verificationNotes && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-md">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Verification Notes:</span> {request.verificationNotes}
                    </p>
                    {request.verifiedBy && (
                      <p className="text-sm text-gray-600 mt-1">
                        Verified by {request.verifiedBy} on{' '}
                        {new Date(request.verificationDate || '').toLocaleDateString()}
                      </p>
                    )}
                  </div>
                )}

                {request.status === 'approved' && (
                  <div className="mt-4 p-3 bg-green-50 rounded-md">
                    <p className="text-sm text-green-700">
                      Your request has been approved! Our team will contact you shortly for procurement.
                    </p>
                  </div>
                )}

                {request.status === 'rejected' && (
                  <div className="mt-4 p-3 bg-red-50 rounded-md">
                    <p className="text-sm text-red-700">
                      Your request has been rejected. Please review the verification notes for more information.
                    </p>
                  </div>
                )}

                {request.status === 'in_process' && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-md">
                    <p className="text-sm text-blue-700">
                      Your request is being processed. We will update you once the verification is complete.
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Information Section */}
      <div className="mt-8 bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">About MSP Sales</h3>
        <div className="space-y-4 text-gray-600">
          <p>
            Minimum Support Price (MSP) is a form of market intervention by the Government of India
            to ensure agricultural producers against any sharp fall in farm prices.
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>MSP is announced at the beginning of the sowing season</li>
            <li>The price is fixed based on the recommendations of the CACP</li>
            <li>Government agencies purchase crops at MSP when market prices fall below it</li>
            <li>Quality standards must be met for procurement</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default SellAtMSP;
