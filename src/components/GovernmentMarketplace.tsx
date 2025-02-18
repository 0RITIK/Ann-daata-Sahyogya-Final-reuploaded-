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
  crop: string;
  quantity: number;
  requestDate: string;
  status: 'pending' | 'approved' | 'rejected';
  location: string;
  contactNumber: string;
}

function GovernmentMarketplace() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'schemes' | 'msp' | 'procurement'>('schemes');
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [mspDeclarations, setMSPDeclarations] = useState<MSPDeclaration[]>([]);
  const [procurementRequests, setProcurementRequests] = useState<ProcurementRequest[]>([]);
  const [loading, setLoading] = useState(true);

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

  const handleProcurementAction = async (requestId: string, action: 'approve' | 'reject') => {
    try {
      const response = await axios.put(`http://localhost:5000/api/procurement-requests/${requestId}`, {
        status: action === 'approve' ? 'approved' : 'rejected'
      });

      if (response.data.success) {
        setProcurementRequests(prevRequests =>
          prevRequests.map(request =>
            request.id === requestId
              ? { ...request, status: action === 'approve' ? 'approved' as const : 'rejected' as const }
              : request
          )
        );
      }
    } catch (error) {
      console.error('Error updating procurement request:', error);
    }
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
                  <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                    New MSP Declaration
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Crop</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price (₹/Quintal)</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Season</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Year</th>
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
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded-full text-sm ${
                              declaration.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {declaration.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button className="text-green-600 hover:text-green-700 mr-2">Edit</button>
                            {declaration.status === 'draft' && (
                              <button className="text-blue-600 hover:text-blue-700">Publish</button>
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
                      {/* Add more states */}
                    </select>
                    <select className="border rounded-lg px-3 py-2">
                      <option value="all">All Crops</option>
                      <option value="wheat">Wheat</option>
                      <option value="rice">Rice</option>
                      {/* Add more crops */}
                    </select>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Farmer</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Crop</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity (Quintals)</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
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
                          <td className="px-6 py-4 whitespace-nowrap">{request.crop}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{request.quantity}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{request.location}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded-full text-sm ${
                              request.status === 'approved' ? 'bg-green-100 text-green-800' :
                              request.status === 'rejected' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {request.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {request.status === 'pending' && (
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleProcurementAction(request.id, 'approve')}
                                  className="text-green-600 hover:text-green-700"
                                >
                                  <CheckCircle2 className="h-5 w-5" />
                                </button>
                                <button
                                  onClick={() => handleProcurementAction(request.id, 'reject')}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <AlertTriangle className="h-5 w-5" />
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
