import React, { useState, useEffect } from 'react';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import axios from 'axios';

interface PKVYData {
  year: string;
  allocation: number;
  release: number;
  expenditure: number;
}

interface StateData {
  name: string;
  data: PKVYData[];
}

interface StateAnalysis {
  [key: string]: {
    trend: string;
    tips: string[];
    prediction: string;
  }
}

interface MCSSData {
  year: string;
  allocation: number;
  release: number;
}

interface MCSSStateAnalysis {
  [key: string]: {
    trend: string;
    implementation: string[];
    outlook: string;
  }
}

interface MOVCDNERData {
  year: string;
  allocation: number;
  release: number;
  expenditure: number;
}

interface MOVCDNERStateData {
  name: string;
  data: MOVCDNERData[];
}

interface MOVCDNERStateAnalysis {
  [key: string]: {
    trend: string;
    implementation: string[];
    outlook: string;
  }
}

function SubsidySchemes() {
  const [loading, setLoading] = useState(false);
  const [selectedState, setSelectedState] = useState('');
  const [states, setStates] = useState<string[]>([]);
  const [stateData, setStateData] = useState<PKVYData[]>([]);
  const [stateAnalysis, setStateAnalysis] = useState<StateAnalysis>({});
  const [yearlyTotals, setYearlyTotals] = useState<PKVYData[]>([]);

  const [mcssLoading, setMCSSLoading] = useState(false);
  const [selectedMCSSState, setSelectedMCSSState] = useState('');
  const [mcssStates, setMCSSStates] = useState<string[]>([]);
  const [mcssStateData, setMCSSStateData] = useState<MCSSData[]>([]);
  const [mcssTotalData, setMCSSTotalData] = useState<MCSSData[]>([]);

  const [movcdnerData, setMOVCDNERData] = useState<MOVCDNERData[]>([]);
  const [selectedMOVCDNERState, setSelectedMOVCDNERState] = useState('');
  const [movcdnerStates, setMOVCDNERStates] = useState<string[]>([]);
  const [movcdnerLoading, setMOVCDNERLoading] = useState(true);
  const [movcdnerError, setMOVCDNERError] = useState('');

  const stateAnalysisData: StateAnalysis = {
    'Andhra Pradesh': {
      trend: 'Increasing allocation with improved utilization in recent years',
      tips: [
        'Focus on cluster development for organic farming',
        'Strengthen marketing linkages for organic produce',
        'Enhance certification process efficiency'
      ],
      prediction: 'Expected to maintain high utilization rate with increased allocation in coming years'
    },
    'Bihar': {
      trend: 'Fluctuating allocation with moderate utilization',
      tips: [
        'Improve implementation at district level',
        'Enhance farmer training programs',
        'Strengthen monitoring mechanisms'
      ],
      prediction: 'Potential for improved fund utilization with better implementation'
    },
    'Uttar Pradesh': {
      trend: 'Consistently high allocation with good utilization rate',
      tips: [
        'Expand organic farming clusters',
        'Develop organic seed banks',
        'Strengthen farmer producer organizations'
      ],
      prediction: 'Expected to lead in organic farming adoption with sustained funding'
    },
    // Add more state-specific analysis as needed
  };

  const mcssStateAnalysis: MCSSStateAnalysis = {
    'Andhra Pradesh': {
      trend: 'Consistent allocation with improved fund utilization in recent years',
      implementation: [
        'Focus on integrated farming systems',
        'Strengthen digital agriculture initiatives',
        'Enhance farmer capacity building programs'
      ],
      outlook: 'Expected to maintain steady growth with focus on sustainable agriculture practices'
    },
    'Uttar Pradesh': {
      trend: 'Highest allocation among states with strong implementation record',
      implementation: [
        'Scale up farm mechanization programs',
        'Expand irrigation infrastructure',
        'Strengthen FPO development'
      ],
      outlook: 'Projected to lead in agricultural modernization with continued high allocation'
    },
    'Maharashtra': {
      trend: 'Growing allocation with focus on drought-prone area development',
      implementation: [
        'Promote climate-resilient agriculture',
        'Strengthen market linkages',
        'Enhance water conservation measures'
      ],
      outlook: 'Expected to see increased allocation for climate adaptation initiatives'
    },
    'Tamil Nadu': {
      trend: 'Steady increase in allocation with efficient fund utilization',
      implementation: [
        'Focus on precision farming',
        'Promote crop diversification',
        'Strengthen agricultural value chains'
      ],
      outlook: 'Projected growth in allocation for technological advancement in agriculture'
    },
    'Punjab': {
      trend: 'Stable allocation with emphasis on sustainable agriculture',
      implementation: [
        'Promote crop diversification',
        'Strengthen soil health management',
        'Enhance water use efficiency'
      ],
      outlook: 'Focus expected to shift towards sustainable farming practices'
    }
  };

  const movcdnerStateAnalysis: MOVCDNERStateAnalysis = {
    'Arunachal Pradesh': {
      trend: 'Steady increase in fund allocation with improved utilization rates',
      implementation: [
        'Focus on organic farming practices',
        'Development of local value chains',
        'Capacity building of farmers'
      ],
      outlook: 'Expected to achieve 100% organic farming status by 2025'
    },
    'Assam': {
      trend: 'Consistent growth in both allocation and expenditure',
      implementation: [
        'Integration with traditional farming methods',
        'Market linkage development',
        'Infrastructure improvement'
      ],
      outlook: 'Projected 30% increase in organic production by 2024'
    },
    'Manipur': {
      trend: 'Fluctuating allocation but improving implementation efficiency',
      implementation: [
        'Cluster development approach',
        'Focus on indigenous crop varieties',
        'Export promotion initiatives'
      ],
      outlook: 'Growing potential for organic exports to Southeast Asian markets'
    },
    'Meghalaya': {
      trend: 'Gradual increase in fund utilization and project coverage',
      implementation: [
        'Community-based certification systems',
        'Local market development',
        'Youth engagement in organic farming'
      ],
      outlook: 'Expected to become a major organic farming hub by 2025'
    },
    'Mizoram': {
      trend: 'Strong growth in allocation with high utilization rates',
      implementation: [
        'Focus on horticultural crops',
        'Value addition initiatives',
        'Certification support'
      ],
      outlook: 'Potential to become leading organic fruit producer in NE region'
    },
    'Nagaland': {
      trend: 'Significant improvement in fund absorption and implementation',
      implementation: [
        'Traditional knowledge integration',
        'Market infrastructure development',
        'Organic seed production'
      ],
      outlook: 'Projected 40% increase in organic farming area by 2024'
    },
    'Sikkim': {
      trend: 'Model state with exemplary implementation and utilization',
      implementation: [
        'Comprehensive organic policy',
        'Strong certification system',
        'Established market linkages'
      ],
      outlook: 'Continuing as benchmark state for organic farming'
    },
    'Tripura': {
      trend: 'Steady progress in scheme implementation and fund utilization',
      implementation: [
        'Focus on small and marginal farmers',
        'Processing infrastructure development',
        'Marketing support systems'
      ],
      outlook: 'Expected 25% growth in organic production annually'
    }
  };

  useEffect(() => {
    const fetchPKVYData = async () => {
      setLoading(true);
      try {
        const response = await axios.get('/subsidy/PMVY.json');
        const data = response.data.Worksheet;
        
        // Extract states (excluding header and total)
        const stateList = data
          .slice(1, -1)
          .map((row: any) => row.Column2)
          .filter((state: string) => state !== 'Total');
        
        setStates(stateList);
        
        // Get the total row
        const totalRow = data.find((row: any) => row.Column2 === 'Total');
        if (totalRow) {
          const yearlyTotals: PKVYData[] = [
            {
              year: '2021-22',
              allocation: parseFloat(totalRow['2021-22']) || 0,
              release: parseFloat(totalRow.Column4) || 0,
              expenditure: parseFloat(totalRow.Column5) || 0
            },
            {
              year: '2022-23',
              allocation: parseFloat(totalRow['2022-23']) || 0,
              release: parseFloat(totalRow.Column7) || 0,
              expenditure: parseFloat(totalRow.Column8) || 0
            },
            {
              year: '2023-24',
              allocation: parseFloat(totalRow['2023-24']) || 0,
              release: parseFloat(totalRow.Column10) || 0,
              expenditure: parseFloat(totalRow.Column11) || 0
            },
            {
              year: '2024-25',
              allocation: parseFloat(totalRow['2024-25']) || 0,
              release: parseFloat(totalRow.Column13) || 0,
              expenditure: parseFloat(totalRow.Column14) || 0
            }
          ];
          setYearlyTotals(yearlyTotals);
        }
        
        if (stateList.length > 0 && !selectedState) {
          setSelectedState(stateList[0]);
        }
      } catch (error) {
        console.error('Error fetching PKVY data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPKVYData();
  }, []);

  useEffect(() => {
    if (selectedState) {
      const fetchStateData = async () => {
    setLoading(true);
        try {
          const response = await axios.get('/subsidy/PMVY.json');
          const data = response.data.Worksheet;
          
          const stateRow = data.find((row: any) => row.Column2 === selectedState);
          
          if (stateRow) {
            const formattedData: PKVYData[] = [
              {
                year: '2021-22',
                allocation: parseFloat(stateRow['2021-22']) || 0,
                release: parseFloat(stateRow.Column4) || 0,
                expenditure: parseFloat(stateRow.Column5) || 0
              },
              {
                year: '2022-23',
                allocation: parseFloat(stateRow['2022-23']) || 0,
                release: parseFloat(stateRow.Column7) || 0,
                expenditure: parseFloat(stateRow.Column8) || 0
              },
              {
                year: '2023-24',
                allocation: parseFloat(stateRow['2023-24']) || 0,
                release: parseFloat(stateRow.Column10) || 0,
                expenditure: parseFloat(stateRow.Column11) || 0
              },
              {
                year: '2024-25',
                allocation: parseFloat(stateRow['2024-25']) || 0,
                release: parseFloat(stateRow.Column13) || 0,
                expenditure: parseFloat(stateRow.Column14) || 0
              }
            ];
            
            setStateData(formattedData);
          }
        } catch (error) {
          console.error('Error fetching state data:', error);
        } finally {
      setLoading(false);
        }
      };

      fetchStateData();
    }
  }, [selectedState]);

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedState(e.target.value);
  };

  useEffect(() => {
    const fetchMCSSData = async () => {
      setMCSSLoading(true);
      try {
        const response = await axios.get('/subsidy/MCSS.json');
        const data = response.data.Worksheet;
        
        // Extract states (excluding header and total)
        const stateList = data
          .slice(1, -1)
          .map((row: any) => row.Column2)
          .filter((state: string) => state !== 'Total');
        
        setMCSSStates(stateList);
        
        // Get the total row
        const totalRow = data.find((row: any) => row.Column2 === 'Total');
        if (totalRow) {
          const yearlyTotals: MCSSData[] = [
            {
              year: '2019-20',
              allocation: parseFloat(totalRow['2019-20']) || 0,
              release: parseFloat(totalRow.Column4) || 0
            },
            {
              year: '2020-21',
              allocation: parseFloat(totalRow['2020-21']) || 0,
              release: parseFloat(totalRow.Column6) || 0
            },
            {
              year: '2021-22',
              allocation: parseFloat(totalRow['2021-22']) || 0,
              release: parseFloat(totalRow.Column8) || 0
            },
            {
              year: '2022-23',
              allocation: parseFloat(totalRow['2022-23']) || 0,
              release: parseFloat(totalRow.Column10) || 0
            },
            {
              year: '2023-24',
              allocation: parseFloat(totalRow['2023-24']) || 0,
              release: parseFloat(totalRow.Column12) || 0
            }
          ];
          setMCSSTotalData(yearlyTotals);
        }
        
        if (stateList.length > 0 && !selectedMCSSState) {
          setSelectedMCSSState(stateList[0]);
        }
      } catch (error) {
        console.error('Error fetching MCSS data:', error);
      } finally {
        setMCSSLoading(false);
      }
    };

    fetchMCSSData();
  }, []);

  useEffect(() => {
    if (selectedMCSSState) {
      const fetchStateData = async () => {
        setMCSSLoading(true);
        try {
          const response = await axios.get('/subsidy/MCSS.json');
          const data = response.data.Worksheet;
          
          const stateRow = data.find((row: any) => row.Column2 === selectedMCSSState);
          
          if (stateRow) {
            const formattedData: MCSSData[] = [
              {
                year: '2019-20',
                allocation: parseFloat(stateRow['2019-20']) || 0,
                release: parseFloat(stateRow.Column4) || 0
              },
              {
                year: '2020-21',
                allocation: parseFloat(stateRow['2020-21']) || 0,
                release: parseFloat(stateRow.Column6) || 0
              },
              {
                year: '2021-22',
                allocation: parseFloat(stateRow['2021-22']) || 0,
                release: parseFloat(stateRow.Column8) || 0
              },
              {
                year: '2022-23',
                allocation: parseFloat(stateRow['2022-23']) || 0,
                release: parseFloat(stateRow.Column10) || 0
              },
              {
                year: '2023-24',
                allocation: parseFloat(stateRow['2023-24']) || 0,
                release: parseFloat(stateRow.Column12) || 0
              }
            ];
            
            setMCSSStateData(formattedData);
          }
        } catch (error) {
          console.error('Error fetching state data:', error);
        } finally {
          setMCSSLoading(false);
        }
      };

      fetchStateData();
    }
  }, [selectedMCSSState]);

  const handleMCSSStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedMCSSState(e.target.value);
  };

  useEffect(() => {
    const fetchMOVCDNERData = async () => {
      setMOVCDNERLoading(true);
      try {
        const response = await axios.get('/subsidy/MOVCDNER.json');
        const data = response.data.Worksheet;
        
        // Extract states (excluding header and total)
        const stateList = data
          .slice(1, -1)
          .map((row: any) => row.Column2)
          .filter((state: string) => state !== 'Total');
        
        setMOVCDNERStates(stateList);
        
        // Get the total row
        const totalRow = data.find((row: any) => row.Column2 === 'Total');
        if (totalRow) {
          const formattedData: MOVCDNERData[] = [
            {
              year: '2021-22',
              allocation: parseFloat(totalRow['2021-22']) || 0,
              release: parseFloat(totalRow.Column4) || 0,
              expenditure: parseFloat(totalRow.Column5) || 0
            },
            {
              year: '2022-23',
              allocation: parseFloat(totalRow['2022-23']) || 0,
              release: parseFloat(totalRow.Column7) || 0,
              expenditure: parseFloat(totalRow.Column8) || 0
            },
            {
              year: '2023-24',
              allocation: parseFloat(totalRow['2023-24']) || 0,
              release: parseFloat(totalRow.Column10) || 0,
              expenditure: parseFloat(totalRow.Column11) || 0
            },
            {
              year: '2024-25',
              allocation: parseFloat(totalRow['2024-25']) || 0,
              release: parseFloat(totalRow.Column13) || 0,
              expenditure: parseFloat(totalRow.Column14) || 0
            }
          ];
          setMOVCDNERData(formattedData);
        }
        
        if (stateList.length > 0 && !selectedMOVCDNERState) {
          setSelectedMOVCDNERState(stateList[0]);
        }
      } catch (error) {
        console.error('Error fetching MOVCDNER data:', error);
      } finally {
        setMOVCDNERLoading(false);
      }
    };

    fetchMOVCDNERData();
  }, []);

  useEffect(() => {
    if (selectedMOVCDNERState) {
      const fetchStateData = async () => {
        setMOVCDNERLoading(true);
        try {
          const response = await axios.get('/subsidy/MOVCDNER.json');
          const data = response.data.Worksheet;
          
          const stateRow = data.find((row: any) => row.Column2 === selectedMOVCDNERState);
          
          if (stateRow) {
            const formattedData: MOVCDNERData[] = [
              {
                year: '2021-22',
                allocation: parseFloat(stateRow['2021-22']) || 0,
                release: parseFloat(stateRow.Column4) || 0,
                expenditure: parseFloat(stateRow.Column5) || 0
              },
              {
                year: '2022-23',
                allocation: parseFloat(stateRow['2022-23']) || 0,
                release: parseFloat(stateRow.Column7) || 0,
                expenditure: parseFloat(stateRow.Column8) || 0
              },
              {
                year: '2023-24',
                allocation: parseFloat(stateRow['2023-24']) || 0,
                release: parseFloat(stateRow.Column10) || 0,
                expenditure: parseFloat(stateRow.Column11) || 0
              },
              {
                year: '2024-25',
                allocation: parseFloat(stateRow['2024-25']) || 0,
                release: parseFloat(stateRow.Column13) || 0,
                expenditure: parseFloat(stateRow.Column14) || 0
              }
            ];
            
            setMOVCDNERData(formattedData);
          }
        } catch (error) {
          console.error('Error fetching state data:', error);
        } finally {
          setMOVCDNERLoading(false);
        }
      };

      fetchStateData();
    }
  }, [selectedMOVCDNERState]);

  const handleMOVCDNERStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedMOVCDNERState(e.target.value);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Subsidy & Schemes</h1>
        <button
          onClick={() => setLoading(true)}
          className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-500"
        >
          <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Schemes Information Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Nutrient-Based Subsidy Information */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4">Nutrient-Based Subsidy Information</h3>
          <div className="space-y-4">
            <p className="text-gray-600">
              The Nutrient Based Subsidy (NBS) scheme aims to promote balanced fertilization through 
              the use of right kind of nutrients based on proper soil testing.
            </p>
            <div className="bg-gray-50 p-4 rounded-md">
              <h4 className="font-medium mb-2">Current Subsidy Rates (2023-24)</h4>
              <ul className="space-y-2">
                <li>Nitrogen (N): ₹22.456 per kg</li>
                <li>Phosphorus (P): ₹50.789 per kg</li>
                <li>Potassium (K): ₹12.567 per kg</li>
              </ul>
            </div>
          </div>
        </div>

        {/* PKVY Scheme Information */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4">Paramparagat Krishi Vikas Yojana (PKVY)</h3>
          <div className="space-y-4">
            <p className="text-gray-600">
              PKVY is an initiative to promote organic farming. The scheme provides financial assistance 
              to farmers for the adoption of organic farming practices.
            </p>
            <div className="bg-gray-50 p-4 rounded-md">
              <h4 className="font-medium mb-2">Key Benefits</h4>
              <ul className="list-disc list-inside space-y-2 text-gray-600">
                <li>Financial assistance for organic inputs</li>
                <li>Support for certification process</li>
                <li>Marketing assistance for organic products</li>
                <li>Training and capacity building</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Central Schemes Information */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4">Central Government Schemes</h3>
          <div className="space-y-4">
            <p className="text-gray-600">
              Various central government schemes are available to support farmers and promote 
              sustainable agriculture practices.
            </p>
            <div className="bg-gray-50 p-4 rounded-md">
              <h4 className="font-medium mb-2">Major Schemes</h4>
              <ul className="list-disc list-inside space-y-2 text-gray-600">
                <li>PM-KISAN: Direct income support</li>
                <li>Soil Health Card Scheme</li>
                <li>PM Fasal Bima Yojana</li>
                <li>Kisan Credit Card</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Additional Information */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4">How to Apply</h3>
          <div className="space-y-4">
            <p className="text-gray-600">
              Follow these steps to apply for various agricultural subsidies and schemes:
            </p>
            <div className="bg-gray-50 p-4 rounded-md">
              <ol className="list-decimal list-inside space-y-2 text-gray-600">
                <li>Register on the official portal</li>
                <li>Submit required documents</li>
                <li>Complete verification process</li>
                <li>Track application status</li>
              </ol>
            </div>
            <p className="text-sm text-gray-500 mt-4">
              For detailed information and assistance, contact your local agriculture office or visit the official website.
            </p>
          </div>
        </div>
      </div>

      {/* Coming Soon Notice */}
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-8">
        <div className="flex items-center">
          <AlertCircle className="h-5 w-5 text-yellow-400 mr-2" />
          <p className="text-sm text-yellow-700">
            More features coming soon! Currently showing basic information only.
          </p>
        </div>
      </div>

      {/* Funds Analysis Title */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Funds Analysis</h2>
        <p className="mt-2 text-gray-600">Detailed analysis of fund allocation, release, and utilization across various schemes</p>
      </div>

      {/* PKVY Graph Section */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-2xl font-bold mb-6">
          State/UT-wise Details of Funds Allocated, Released and Utilized under PKVY Scheme (2021-22 to 2024-25)
        </h2>
        
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select State/UT
          </label>
          <select
            value={selectedState}
            onChange={handleStateChange}
            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
          >
            {states.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : (
          <>
            <div className="h-96 mb-8">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stateData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="allocation" name="Allocation" fill="#047857" />
                  <Bar dataKey="release" name="Release" fill="#059669" />
                  <Bar dataKey="expenditure" name="Expenditure" fill="#34d399" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Yearly Totals Table */}
            <div className="mb-8 overflow-x-auto">
              <h3 className="text-xl font-semibold mb-4">All India Yearly Totals (₹ in Lakhs)</h3>
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Year
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Allocation
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Release
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Expenditure
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {yearlyTotals.map((total) => (
                    <tr key={total.year}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {total.year}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {total.allocation.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {total.release.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {total.expenditure.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Analysis Section */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-xl font-semibold mb-4">State Analysis</h3>
              
              {stateAnalysisData[selectedState] ? (
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Trend Analysis</h4>
                    <p className="text-gray-600">{stateAnalysisData[selectedState].trend}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Implementation Tips</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-600">
                      {stateAnalysisData[selectedState].tips.map((tip, index) => (
                        <li key={index}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Future Outlook</h4>
                    <p className="text-gray-600">{stateAnalysisData[selectedState].prediction}</p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500">Analysis not available for this state/UT</p>
              )}
            </div>
          </>
        )}
      </div>

      {/* MCSS Graph Section */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-2xl font-bold mb-6">
          State/UT-wise Details of Funds Allocated and Released under Major Centrally Sponsored Schemes (2019-20 to 2023-24)
        </h2>
        
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select State/UT
          </label>
          <select
            value={selectedMCSSState}
            onChange={handleMCSSStateChange}
            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
          >
            {mcssStates.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </div>

        {mcssLoading ? (
          <div className="flex justify-center items-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : (
          <>
            <div className="h-96 mb-8">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={mcssStateData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="allocation" name="Allocation" fill="#047857" />
                  <Bar dataKey="release" name="Release" fill="#059669" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Yearly Totals Table */}
            <div className="mb-8 overflow-x-auto">
              <h3 className="text-xl font-semibold mb-4">All India Yearly Totals (₹ in Lakhs)</h3>
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Year
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Allocation
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Release
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {mcssTotalData.map((total) => (
                    <tr key={total.year}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {total.year}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {total.allocation.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {total.release.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Analysis Section */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-xl font-semibold mb-4">State Analysis</h3>
              
              {mcssStateAnalysis[selectedMCSSState] ? (
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Trend Analysis</h4>
                    <p className="text-gray-600">{mcssStateAnalysis[selectedMCSSState].trend}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Implementation Focus Areas</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-600">
                      {mcssStateAnalysis[selectedMCSSState].implementation.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Future Outlook</h4>
                    <p className="text-gray-600">{mcssStateAnalysis[selectedMCSSState].outlook}</p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500">Analysis not available for this state/UT</p>
              )}
            </div>
          </>
        )}
      </div>

      {/* MOVCDNER Graph Section */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-2xl font-bold mb-6">
          State/UT-wise Details of Funds Allocated, Released and Utilized under MOVCDNER Scheme (2021-22 to 2024-25)
        </h2>
        
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select State/UT
          </label>
          <select
            value={selectedMOVCDNERState}
            onChange={handleMOVCDNERStateChange}
            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
          >
            {movcdnerStates.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </div>

        {movcdnerLoading ? (
          <div className="flex justify-center items-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : (
          <>
            <div className="h-96 mb-8">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={movcdnerData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="allocation" name="Allocation" fill="#047857" />
                  <Bar dataKey="release" name="Release" fill="#059669" />
                  <Bar dataKey="expenditure" name="Expenditure" fill="#34d399" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Yearly Totals Table */}
            <div className="mb-8 overflow-x-auto">
              <h3 className="text-xl font-semibold mb-4">All India Yearly Totals (₹ in Lakhs)</h3>
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Year
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Allocation
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Release
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Expenditure
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {movcdnerData.map((total) => (
                    <tr key={total.year}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {total.year}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {total.allocation.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {total.release.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {total.expenditure.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Analysis Section */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-xl font-semibold mb-4">State Analysis</h3>
              
              {movcdnerStateAnalysis[selectedMOVCDNERState] ? (
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Trend Analysis</h4>
                    <p className="text-gray-600">{movcdnerStateAnalysis[selectedMOVCDNERState].trend}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Implementation Focus Areas</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-600">
                      {movcdnerStateAnalysis[selectedMOVCDNERState].implementation.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Future Outlook</h4>
                    <p className="text-gray-600">{movcdnerStateAnalysis[selectedMOVCDNERState].outlook}</p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500">Analysis not available for this state/UT</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default SubsidySchemes;