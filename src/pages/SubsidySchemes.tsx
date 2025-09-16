import React, { useState, useEffect } from 'react';
import { RefreshCw, AlertCircle, ExternalLink } from 'lucide-react';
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
        {/* NBS Scheme Information */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4">Nutrient-Based Subsidy (NBS) Scheme</h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">About the Scheme</h4>
              <p className="text-gray-600">
                The Nutrient Based Subsidy (NBS) scheme aims to promote balanced fertilization through 
                the use of right kind of nutrients based on proper soil testing.
              </p>
            </div>

            <div>
              <h4 className="font-medium mb-2">Key Features</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-600">
                <li>Subsidy Based on Nutrient Content</li>
                <li>Encourages Customized Fertilization</li>
                <li>Includes City Compost</li>
                <li>Direct Benefit Transfer (DBT) System</li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-2">Eligibility Criteria</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-600">
                <li>Must be a registered farmer (Aadhaar-linked)</li>
                <li>Purchase from licensed retailers</li>
                <li>No specific income limit</li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-2">Current Subsidy Rates (2023-24)</h4>
              <div className="space-y-2">
                <div className="bg-gray-50 p-3 rounded">
                  <p className="font-medium">Nitrogen (N)</p>
                  <p className="text-green-600 font-bold">₹22.456 per kg</p>
                  <p className="text-sm text-gray-600">Essential for leaf growth and green vegetation</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="font-medium">Phosphorus (P)</p>
                  <p className="text-green-600 font-bold">₹50.789 per kg</p>
                  <p className="text-sm text-gray-600">Critical for root development and flowering</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="font-medium">Potassium (K)</p>
                  <p className="text-green-600 font-bold">₹12.567 per kg</p>
                  <p className="text-sm text-gray-600">Important for overall plant health and disease resistance</p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">Application Process</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-600">
                <li>Purchase from Authorized Dealers - Buy fertilizers from dealers linked to DBT system</li>
                <li>Aadhaar-Based Sale - Authentication required at point of sale</li>
                <li>Automatic Subsidy Application - Government pays manufacturers to ensure lower farmer prices</li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-2">Additional Resources</h4>
              <ul className="space-y-2">
                <li>
                  <a href="https://fert.nic.in" target="_blank" rel="noopener noreferrer" 
                     className="flex items-center space-x-2 text-green-600 hover:text-green-700">
                    <span>Department of Fertilizers</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </li>
                <li>
                  <a href="https://www.pmkisan.gov.in" target="_blank" rel="noopener noreferrer"
                     className="flex items-center space-x-2 text-green-600 hover:text-green-700">
                    <span>PM-KISAN Portal</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </li>
                <li className="text-gray-600">Visit district agricultural offices</li>
              </ul>
            </div>
          </div>
        </div>

        {/* PKVY Scheme Information */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4">Paramparagat Krishi Vikas Yojana (PKVY)</h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">About the Scheme</h4>
              <p className="text-gray-600">
                The Paramparagat Krishi Vikas Yojana (PKVY) is a government scheme aimed at promoting organic farming in India. 
                Launched under the National Mission for Sustainable Agriculture (NMSA), PKVY encourages farmers to adopt traditional 
                and chemical-free farming practices, ensuring sustainability and improved soil health.
              </p>
            </div>

            <div>
              <h4 className="font-medium mb-2">Key Features</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-600">
                <li>Cluster-Based Approach – Farmers are organized into groups of 50 or more, covering a minimum of 50 acres</li>
                <li>Financial Assistance – Farmers receive up to ₹50,000 per hectare for three years</li>
                <li>Support for Certification – Funding for PGS-India organic certification</li>
                <li>Marketing and Branding – Assistance for product marketing</li>
                <li>Capacity Building – Training sessions and workshops</li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-2">Eligibility Criteria</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-600">
                <li>Open to all farmers willing to adopt organic farming practices</li>
                <li>Must be part of a recognized farmer cluster</li>
                <li>Should adhere to PGS-India organic certification norms</li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-2">How to Apply</h4>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-medium">1</div>
                  <div>
                    <p className="font-medium">Join a Farmer Cluster</p>
                    <p className="text-sm text-gray-600">Form or join an existing cluster under the scheme</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-medium">2</div>
                  <div>
                    <p className="font-medium">Register with Nodal Agency</p>
                    <p className="text-sm text-gray-600">Apply through state agriculture departments or Krishi Vigyan Kendras (KVKs)</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-medium">3</div>
                  <div>
                    <p className="font-medium">Follow Organic Practices</p>
                    <p className="text-sm text-gray-600">Implement organic methods as per PGS-India guidelines</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-medium">4</div>
                  <div>
                    <p className="font-medium">Obtain Certification</p>
                    <p className="text-sm text-gray-600">Get certified under the PGS system for organic product recognition</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-medium">5</div>
                  <div>
                    <p className="font-medium">Avail Financial Support</p>
                    <p className="text-sm text-gray-600">Utilize government grants for inputs, training, and marketing</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">Financial Support</h4>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Cluster Formation</h4>
                <p className="text-2xl font-bold text-green-600 mb-2">₹50,000 per hectare</p>
                <p className="text-gray-600">Duration: 3 years</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">Additional Resources</h4>
              <ul className="space-y-2">
                <li>
                  <a href="https://agricoop.nic.in" target="_blank" rel="noopener noreferrer"
                     className="flex items-center space-x-2 text-green-600 hover:text-green-700">
                    <span>Ministry of Agriculture & Farmers Welfare</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </li>
                <li>
                  <a href="https://pgsindia-ncof.gov.in" target="_blank" rel="noopener noreferrer"
                     className="flex items-center space-x-2 text-green-600 hover:text-green-700">
                    <span>PKVY Portal</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </li>
                <li className="text-gray-600">Local Agricultural Departments</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Central Schemes Information */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4">Central Government Schemes</h3>
          <div className="space-y-6">
            <div>
              <h4 className="font-medium mb-2">PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)</h4>
              <p className="text-gray-600 mb-2">Direct income support of ₹6,000 per year to small and marginal farmers, transferred in three equal installments.</p>
              <div className="space-y-4">
                <div>
                  <h5 className="text-sm font-medium text-gray-700">Key Features</h5>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Direct income support to farmers</li>
                    <li>₹6,000 per year in three installments</li>
                    <li>Beneficiaries must be landholding farmers</li>
                    <li>Registered with state government records</li>
                  </ul>
                </div>
                <div>
                  <h5 className="text-sm font-medium text-gray-700">Eligibility</h5>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Small and marginal farmers</li>
                    <li>Must be registered in state records</li>
                    <li>Valid land ownership documents</li>
                  </ul>
                </div>
                <a href="https://www.pmkisan.gov.in" target="_blank" rel="noopener noreferrer"
                   className="flex items-center space-x-2 text-green-600 hover:text-green-700">
                  <span>Visit PM-KISAN Portal</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">Soil Health Card Scheme</h4>
              <p className="text-gray-600 mb-2">Provides farmers with a detailed soil analysis to optimize the use of fertilizers and improve productivity.</p>
              <div className="space-y-4">
                <div>
                  <h5 className="text-sm font-medium text-gray-700">Key Features</h5>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Detailed soil analysis</li>
                    <li>Conducted every two years</li>
                    <li>Assesses nutrient and pH levels</li>
                    <li>Promotes sustainable farming</li>
                  </ul>
                </div>
                <div>
                  <h5 className="text-sm font-medium text-gray-700">Benefits</h5>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Optimizes fertilizer usage</li>
                    <li>Improves soil health</li>
                    <li>Reduces chemical fertilizer usage</li>
                    <li>Increases productivity</li>
                  </ul>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">PM Fasal Bima Yojana</h4>
              <p className="text-gray-600 mb-2">Crop insurance scheme that protects farmers against losses due to natural calamities, pests, and diseases.</p>
              <div className="space-y-4">
                <div>
                  <h5 className="text-sm font-medium text-gray-700">Key Features</h5>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Comprehensive crop insurance</li>
                    <li>Low premium rates</li>
                    <li>Government subsidized</li>
                    <li>Protection against natural calamities</li>
                  </ul>
                </div>
                <div>
                  <h5 className="text-sm font-medium text-gray-700">Coverage</h5>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Natural calamities</li>
                    <li>Pest attacks</li>
                    <li>Plant diseases</li>
                    <li>Post-harvest losses</li>
                  </ul>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">Kisan Credit Card (KCC)</h4>
              <p className="text-gray-600 mb-2">Provides farmers with easy access to credit for agricultural and allied activities.</p>
              <div className="space-y-4">
                <div>
                  <h5 className="text-sm font-medium text-gray-700">Key Features</h5>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Easy credit access</li>
                    <li>Low-interest rates</li>
                    <li>Flexible repayment schedule</li>
                    <li>Multiple withdrawal facility</li>
                  </ul>
                </div>
                <div>
                  <h5 className="text-sm font-medium text-gray-700">Benefits</h5>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Meets input costs</li>
                    <li>Supports agricultural operations</li>
                    <li>Available through banks and cooperatives</li>
                    <li>Simplified loan process</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Information */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4">Additional Resources</h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Official Portals</h4>
              <ul className="space-y-2">
                <li>
                  <a href="https://www.pmkisan.gov.in" target="_blank" rel="noopener noreferrer" 
                     className="flex items-center space-x-2 text-green-600 hover:text-green-700">
                    <span>PM-KISAN Portal</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </li>
                <li>
                  <a href="https://www.agricoop.nic.in" target="_blank" rel="noopener noreferrer"
                     className="flex items-center space-x-2 text-green-600 hover:text-green-700">
                    <span>Ministry of Agriculture</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-2">Local Support</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-600">
                <li>District Agriculture Offices</li>
                <li>Krishi Vigyan Kendras</li>
                <li>State Agriculture Departments</li>
              </ul>
            </div>
          </div>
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

      {/* MOVCDNER Scheme Section */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-2xl font-bold mb-6">Mission Organic Value Chain Development for North Eastern Region (MOVCDNER)</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h3 className="text-xl font-semibold mb-4">About the Scheme</h3>
            <p className="text-gray-600 mb-6">
              The Mission Organic Value Chain Development for North Eastern Region (MOVCDNER) is a central government scheme 
              aimed at promoting organic farming in the North Eastern states of India. This initiative supports the entire 
              organic value chain from production, certification, processing, and marketing of organic produce.
            </p>

            <div className="mb-6">
              <h4 className="font-semibold mb-3">Objectives</h4>
              <ul className="list-disc list-inside space-y-2 text-gray-600">
                <li>Promote organic farming in North Eastern states</li>
                <li>Support entire organic value chain development</li>
                <li>Enhance farmer income through organic certification</li>
                <li>Create market linkages for organic produce</li>
              </ul>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold mb-3">Key Features</h4>
              <ul className="list-disc list-inside space-y-2 text-gray-600">
                <li>Cluster-Based Organic Farming - Farmers organized into clusters and FPOs</li>
                <li>Financial Assistance - Up to ₹10,000 per hectare for organic conversion</li>
                <li>Market Linkages & Processing Units Support</li>
                <li>Certification Support under PGS-India</li>
                <li>Promotion of Organic Brands from North East</li>
              </ul>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold mb-3">Eligibility Criteria</h4>
              <ul className="list-disc list-inside space-y-2 text-gray-600">
                <li>Must be a farmer in North Eastern states (Arunachal Pradesh, Assam, Manipur, Meghalaya, Mizoram, Nagaland, Sikkim, Tripura)</li>
                <li>Must be part of an organic farming cluster or Farmer Producer Organization (FPO)</li>
                <li>Willing to transition to organic farming</li>
                <li>Must comply with certification requirements</li>
              </ul>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-4">How to Apply</h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-semibold">
                  1
                </div>
                <div>
                  <h4 className="font-medium mb-1">Join Organic Farming Cluster</h4>
                  <p className="text-gray-600">Enroll in recognized clusters under the scheme</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-semibold">
                  2
                </div>
                <div>
                  <h4 className="font-medium mb-1">Register with Nodal Agencies</h4>
                  <p className="text-gray-600">Apply through State Department of Agriculture or Regional Organic Farming Promotion Agencies</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-semibold">
                  3
                </div>
                <div>
                  <h4 className="font-medium mb-1">Follow Organic Practices</h4>
                  <p className="text-gray-600">Adhere to organic farming guidelines for certification</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-semibold">
                  4
                </div>
                <div>
                  <h4 className="font-medium mb-1">Obtain Support</h4>
                  <p className="text-gray-600">Utilize scheme benefits for production, certification, and marketing</p>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-4">Financial Support</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Organic Conversion</h4>
                <p className="text-2xl font-bold text-green-600 mb-2">₹10,000 per hectare</p>
                <p className="text-gray-600">Duration: Conversion period</p>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-4">Additional Resources</h3>
              <div className="grid grid-cols-1 gap-4">
                <a href="https://agricoop.nic.in" target="_blank" rel="noopener noreferrer"
                   className="flex items-center space-x-2 text-green-600 hover:text-green-700">
                  <span>Ministry of Agriculture & Farmers Welfare</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
                <a href="https://movcdner.gov.in" target="_blank" rel="noopener noreferrer"
                   className="flex items-center space-x-2 text-green-600 hover:text-green-700">
                  <span>MOVCDNER Portal</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
                <div className="text-gray-600">State Agriculture Departments</div>
                <div className="text-gray-600">Krishi Vigyan Kendras (KVKs)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SubsidySchemes;