import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Building2, TrendingUp, FileText, ShoppingBag, AlertTriangle, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

interface Scheme {
  id: string;
  title: string;
  description: string;
  budget: number;
  startDate: string;
  endDate: string;
  eligibility: string;
  status: 'active' | 'pending' | 'completed' | 'rejected';
  department: string;
}

interface MSPDeclaration {
  id: string;
  crop: string;
  price: number;
  season: string;
  year: number;
  state: string;
  status: 'draft' | 'published';
}

interface ProcurementRequest {
  id: string;
  farmerName: string;
  cropName: string;
  quantity: number;
  requestDate: string;
  status: 'pending' | 'in_process' | 'approved' | 'rejected' | 'payment_completed';
  location: {
    address: string;
    village: string;
    district: string;
    state: string;
    pincode: string;
  };
  contactNumber: string;
  verificationNotes?: string;
  verifiedBy?: string;
  verificationDate?: string;
  paymentDetails?: {
    transactionId?: string;
    amount: number;
    paidAt?: string;
    status: 'pending' | 'completed' | 'failed';
  };
}

function GovernmentMarketplace() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'schemes' | 'msp' | 'procurement'>('schemes');
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [mspDeclarations, setMSPDeclarations] = useState<MSPDeclaration[]>([]);
  const [procurementRequests, setProcurementRequests] = useState<ProcurementRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMSPForm, setShowMSPForm] = useState(false);
  const [editingMSP, setEditingMSP] = useState<MSPDeclaration | null>(null);
  const [mspFormData, setMSPFormData] = useState({
    crop: '',
    price: '',
    season: '',
    year: new Date().getFullYear(),
    state: user?.state || '',
    status: 'draft' as 'draft' | 'published'
  });

  useEffect(() => {
    // Fetch initial data
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [schemesRes, mspRes, procurementRes] = await Promise.all([
        axios.get('http://localhost:5000/api/schemes'),
        axios.get('http://localhost:5000/api/msp-declarations'),
        axios.get('http://localhost:5000/api/procurement-requests')
      ]);

      setSchemes(schemesRes.data);
      setMSPDeclarations(mspRes.data);
      setProcurementRequests(procurementRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSchemeAction = async (schemeId: string, action: 'approve' | 'reject') => {
    try {
      const response = await axios.put(`http://localhost:5000/api/schemes/${schemeId}`, {
        status: action === 'approve' ? 'active' : 'rejected'
      });

      if (response.data.success) {
        setSchemes(prevSchemes =>
          prevSchemes.map(scheme =>
            scheme.id === schemeId
              ? { ...scheme, status: action === 'approve' ? 'active' as const : 'rejected' as const }
              : scheme
          )
        );
      }
    } catch (error) {
      console.error('Error updating scheme:', error);
    }
  };

  const handleMSPAction = async (declarationId: string, action: 'publish' | 'draft') => {
    try {
      const response = await axios.put(`http://localhost:5000/api/msp-declarations/${declarationId}`, {
        status: action === 'publish' ? 'published' : 'draft'
      });

      if (response.data.success) {
        setMSPDeclarations(prevDeclarations =>
          prevDeclarations.map(declaration =>
            declaration.id === declarationId
              ? { ...declaration, status: action === 'publish' ? 'published' as const : 'draft' as const }
              : declaration
          )
        );
      }
    } catch (error) {
      console.error('Error updating MSP declaration:', error);
    }
  };

  const handlePayment = async (request: ProcurementRequest) => {
    try {
      // Find the MSP price for the crop
      const mspDeclaration = mspDeclarations.find(d => d.crop === request.cropName);
      if (!mspDeclaration) {
        console.error('MSP declaration not found for crop:', request.cropName);
        alert('Error: MSP price not found for this crop');
        return;
      }

      const amountInRupees = mspDeclaration.price * request.quantity;
      let amountInPaise = Math.round(amountInRupees * 100); // Convert to paise

      // Razorpay test mode has a maximum amount limit
      const MAX_AMOUNT = 500000 * 100; // 5 lakhs in paise
      if (amountInPaise > MAX_AMOUNT) {
        const confirmation = window.confirm(
          `The total amount (₹${(amountInPaise/100).toLocaleString()}) exceeds the maximum limit for a single transaction in test mode. Would you like to process a partial payment of ₹5,00,000?`
        );
        if (!confirmation) {
          return;
        }
        amountInPaise = MAX_AMOUNT;
      }

      console.log('Creating payment for amount:', amountInPaise); // Debug log

      // Create order
      const orderResponse = await axios.post('/api/payment/create-order', {
        amount: amountInPaise,
        currency: 'INR',
        receipt: `proc_${request.id}`,
        notes: {
          requestId: request.id,
          cropName: request.cropName,
          quantity: request.quantity,
          farmerName: request.farmerName,
          mspPrice: mspDeclaration.price,
          isPartialPayment: amountInPaise !== Math.round(amountInRupees * 100),
          totalAmount: Math.round(amountInRupees * 100)
        }
      });

      console.log('Order response:', orderResponse.data); // Debug log

      if (!orderResponse.data || !orderResponse.data.id) {
        console.error('Invalid order response:', orderResponse);
        alert('Error creating payment order. Please try again.');
        return;
      }

      // Initialize Razorpay options
      const options = {
        key: 'rzp_test_uP4eVapQyHYMae',
        amount: amountInPaise,
        currency: 'INR',
        name: 'Ann-daata Sahyogya',
        description: `MSP Payment for ${request.quantity} quintals of ${request.cropName}${amountInPaise !== Math.round(amountInRupees * 100) ? ' (Partial Payment)' : ''}`,
        order_id: orderResponse.data.id,
        prefill: {
          name: request.farmerName,
          contact: request.contactNumber,
          email: user?.email || ''
        },
        notes: {
          requestId: request.id,
          cropName: request.cropName,
          quantity: request.quantity,
          isPartialPayment: amountInPaise !== Math.round(amountInRupees * 100),
          totalAmount: Math.round(amountInRupees * 100)
        },
        theme: {
          color: '#16a34a'
        },
        handler: async function (response: any) {
          try {
            // Verify payment
            const verifyResponse = await axios.post('/api/payment/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              requestId: request.id,
              amount: amountInPaise / 100, // Convert back to rupees
              paymentDetails: {
                transactionId: response.razorpay_payment_id,
                amount: amountInPaise / 100,
                paidAt: new Date().toISOString(),
                status: 'completed',
                isPartialPayment: amountInPaise !== Math.round(amountInRupees * 100),
                totalAmount: amountInRupees
              }
            });

            if (verifyResponse.data.success) {
              await handleProcurementAction(
                request.id, 
                'payment_completed', 
                `Payment ${amountInPaise !== Math.round(amountInRupees * 100) ? '(Partial) ' : ''}completed successfully. Amount: ₹${(amountInPaise/100).toLocaleString()}`
              );
              
              if (amountInPaise !== Math.round(amountInRupees * 100)) {
                alert(`Partial payment of ₹${(amountInPaise/100).toLocaleString()} successful! Remaining amount: ₹${(amountInRupees - amountInPaise/100).toLocaleString()}`);
              } else {
                alert('Payment successful! The procurement request has been updated.');
              }
              
              fetchData();
            } else {
              console.error('Payment verification failed:', verifyResponse.data);
              alert('Payment verification failed. Please contact support.');
            }
          } catch (error: any) {
            console.error('Payment verification error:', error);
            alert('Payment verification failed: ' + (error.response?.data?.message || error.message));
          }
        }
      };

      // Create Razorpay instance and open payment modal
      const razorpay = new (window as any).Razorpay(options);
      razorpay.on('payment.failed', function (response: any) {
        console.error('Payment failed:', response.error);
        alert(`Payment failed: ${response.error.description}`);
      });
      razorpay.open();
    } catch (error: any) {
      console.error('Error initiating payment:', error);
      alert('Error initiating payment: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleProcurementAction = async (requestId: string, action: 'process' | 'approve' | 'reject' | 'payment_completed', notes?: string) => {
    try {
      const status = 
        action === 'process' ? 'in_process' : 
        action === 'approve' ? 'approved' : 
        action === 'payment_completed' ? 'payment_completed' :
        'rejected';
      
      const response = await axios.put(`http://localhost:5000/api/procurement-requests/${requestId}`, {
        status,
        verificationNotes: notes || '',
        verifiedBy: user?.name,
        verificationDate: new Date().toISOString()
      });

      if (response.data.success) {
        setProcurementRequests(prevRequests =>
          prevRequests.map(request =>
            request.id === requestId
              ? {
                  ...request,
                  status,
                  verificationNotes: notes,
                  verifiedBy: user?.name,
                  verificationDate: new Date().toISOString()
                }
              : request
          )
        );
      }
    } catch (error) {
      console.error('Error updating procurement request:', error);
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'in_process':
        return 'bg-blue-100 text-blue-800';
      case 'payment_completed':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const handleMSPInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setMSPFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleMSPSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const endpoint = editingMSP 
        ? `http://localhost:5000/api/msp-declarations/${editingMSP.id}`
        : 'http://localhost:5000/api/msp-declarations';
      
      const method = editingMSP ? 'PUT' : 'POST';
      
      const response = await axios({
        method,
        url: endpoint,
        data: {
          ...mspFormData,
          price: parseFloat(mspFormData.price)
        }
      });

      if (response.data.success) {
        fetchData();
        setShowMSPForm(false);
        setEditingMSP(null);
        setMSPFormData({
          crop: '',
          price: '',
          season: '',
          year: new Date().getFullYear(),
          state: user?.state || '',
          status: 'draft'
        });
      }
    } catch (error) {
      console.error('Error submitting MSP declaration:', error);
    }
  };

  const handleEditMSP = (declaration: MSPDeclaration) => {
    setEditingMSP(declaration);
    setMSPFormData({
      crop: declaration.crop,
      price: declaration.price.toString(),
      season: declaration.season,
      year: declaration.year,
      state: declaration.state,
      status: declaration.status
    });
    setShowMSPForm(true);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Government Marketplace</h1>
        <p className="mt-2 text-gray-600">
          Welcome, {user?.name} | Department: {user?.department}
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-4 mb-8">
        <button
          onClick={() => setActiveTab('schemes')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
            activeTab === 'schemes'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          <Building2 className="h-5 w-5" />
          <span>Schemes & Programs</span>
        </button>
        <button
          onClick={() => setActiveTab('msp')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
            activeTab === 'msp'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          <TrendingUp className="h-5 w-5" />
          <span>MSP Declarations</span>
        </button>
        <button
          onClick={() => setActiveTab('procurement')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
            activeTab === 'procurement'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          <ShoppingBag className="h-5 w-5" />
          <span>Procurement Requests</span>
        </button>
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <div className="p-8 text-center">
            <p>Loading...</p>
          </div>
        ) : (
          <>
            {/* Schemes & Programs */}
            {activeTab === 'schemes' && (
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold">Active Schemes & Programs</h2>
                  <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                    Add New Scheme
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {schemes.map((scheme) => (
                    <div key={scheme.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-semibold">{scheme.title}</h3>
                        <span className={`px-2 py-1 rounded-full text-sm ${
                          scheme.status === 'active' ? 'bg-green-100 text-green-800' :
                          scheme.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {scheme.status}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-4">{scheme.description}</p>
                      <div className="space-y-2 text-sm">
                        <p><span className="font-medium">Budget:</span> ₹{scheme.budget.toLocaleString()}</p>
                        <p><span className="font-medium">Duration:</span> {new Date(scheme.startDate).toLocaleDateString()} - {new Date(scheme.endDate).toLocaleDateString()}</p>
                        <p><span className="font-medium">Eligibility:</span> {scheme.eligibility}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MSP Declarations */}
            {activeTab === 'msp' && (
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold">MSP Declarations</h2>
                  <button 
                    onClick={() => {
                      setEditingMSP(null);
                      setMSPFormData({
                        crop: '',
                        price: '',
                        season: '',
                        year: new Date().getFullYear(),
                        state: user?.state || '',
                        status: 'draft'
                      });
                      setShowMSPForm(true);
                    }}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                  >
                    New MSP Declaration
                  </button>
                </div>

                {showMSPForm && (
                  <div className="mb-6 bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-medium mb-4">
                      {editingMSP ? 'Edit MSP Declaration' : 'New MSP Declaration'}
                    </h3>
                    <form onSubmit={handleMSPSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Crop Name</label>
                          <input
                            type="text"
                            name="crop"
                            value={mspFormData.crop}
                            onChange={handleMSPInputChange}
                            required
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹/quintal)</label>
                          <input
                            type="number"
                            name="price"
                            value={mspFormData.price}
                            onChange={handleMSPInputChange}
                            required
                            min="0"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Season</label>
                          <select
                            name="season"
                            value={mspFormData.season}
                            onChange={handleMSPInputChange}
                            required
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                          >
                            <option value="">Select Season</option>
                            <option value="Kharif">Kharif</option>
                            <option value="Rabi">Rabi</option>
                            <option value="Annual">Annual</option>
                            <option value="Zaid">Zaid</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                          <input
                            type="number"
                            name="year"
                            value={mspFormData.year}
                            onChange={handleMSPInputChange}
                            required
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                          <input
                            type="text"
                            name="state"
                            value={mspFormData.state}
                            onChange={handleMSPInputChange}
                            required
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end space-x-3">
                        <button
                          type="button"
                          onClick={() => {
                            setShowMSPForm(false);
                            setEditingMSP(null);
                          }}
                          className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                        >
                          {editingMSP ? 'Update' : 'Create'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Crop</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price (₹/Quintal)</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Season</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Year</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">State</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {mspDeclarations.map((declaration) => (
                        <tr key={declaration.id}>
                          <td className="px-6 py-4 whitespace-nowrap">{declaration.crop}</td>
                          <td className="px-6 py-4 whitespace-nowrap">₹{declaration.price}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{declaration.season}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{declaration.year}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{declaration.state}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded-full text-sm ${
                              declaration.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {declaration.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              onClick={() => handleEditMSP(declaration)}
                              className="text-blue-600 hover:text-blue-700 mr-3"
                            >
                              Edit
                            </button>
                            {declaration.status === 'draft' ? (
                              <button
                                onClick={() => handleMSPAction(declaration.id, 'publish')}
                                className="text-green-600 hover:text-green-700"
                              >
                                Publish
                              </button>
                            ) : (
                              <button
                                onClick={() => handleMSPAction(declaration.id, 'draft')}
                                className="text-yellow-600 hover:text-yellow-700"
                              >
                                Unpublish
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Procurement Requests */}
            {activeTab === 'procurement' && (
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold">Procurement Requests</h2>
                  <div className="flex space-x-2">
                    <select className="border rounded-lg px-3 py-2">
                      <option value="all">All States</option>
                      <option value="punjab">Punjab</option>
                      <option value="haryana">Haryana</option>
                    </select>
                    <select className="border rounded-lg px-3 py-2">
                      <option value="all">All Crops</option>
                      <option value="wheat">Wheat</option>
                      <option value="rice">Rice</option>
                      <option value="cotton">Cotton</option>
                      <option value="sugarcane">Sugarcane</option>
                    </select>
                    <select className="border rounded-lg px-3 py-2">
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="in_process">In Process</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Farmer</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Crop</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Verification</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {procurementRequests.map((request) => (
                        <tr key={request.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="font-medium">{request.farmerName}</div>
                              <div className="text-sm text-gray-500">{request.contactNumber}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="font-medium">{request.cropName}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">{request.quantity} quintals</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm">
                              <div className="font-medium">{request.location.district}, {request.location.state}</div>
                              <div className="text-gray-500">{request.location.village}</div>
                              <div className="text-gray-500">{request.location.address}</div>
                              <div className="text-gray-500">PIN: {request.location.pincode}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded-full text-sm font-medium ${getStatusBadgeColor(request.status)}`}>
                              {request.status.replace('_', ' ').toUpperCase()}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {request.verifiedBy && (
                              <div className="text-sm">
                                <p>By: {request.verifiedBy}</p>
                                <p>Date: {new Date(request.verificationDate || '').toLocaleDateString()}</p>
                                {request.verificationNotes && (
                                  <p className="text-gray-500">Notes: {request.verificationNotes}</p>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {request.status === 'pending' && (
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleProcurementAction(request.id, 'process', 'Verification in progress')}
                                  className="text-blue-600 hover:text-blue-700"
                                  title="Start Processing"
                                >
                                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                  </svg>
                                </button>
                              </div>
                            )}
                            {request.status === 'in_process' && (
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleProcurementAction(request.id, 'approve', 'Verification completed successfully')}
                                  className="text-green-600 hover:text-green-700"
                                  title="Approve"
                                >
                                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                </button>
                                <button
                                  onClick={() => handleProcurementAction(request.id, 'reject', 'Failed verification requirements')}
                                  className="text-red-600 hover:text-red-700"
                                  title="Reject"
                                >
                                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                </button>
                              </div>
                            )}
                            {request.status === 'approved' && (
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handlePayment(request)}
                                  className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                >
                                  Process Payment
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default GovernmentMarketplace;
