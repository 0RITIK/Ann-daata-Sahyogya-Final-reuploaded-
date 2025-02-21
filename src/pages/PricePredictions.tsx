import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { RefreshCw } from 'lucide-react';

interface CropData {
  year: string;
  cost: number;
  msp: number;
  difference: number;
  isPredicted?: boolean;
}

interface MarketData {
  date: string;
  price: number;
  state: string;
  commodity: string;
}

interface DatasetOption {
  value: string;
  label: string;
}

interface AreaProductionData {
  year: string;
  area: number;
  production: number;
  isPredicted?: boolean;
}

function PricePredictions() {
  // Market Price States
  const [marketData, setMarketData] = useState<MarketData[]>([]);
  const [selectedState, setSelectedState] = useState('');
  const [selectedCommodity, setSelectedCommodity] = useState('');
  const [stateOptions, setStateOptions] = useState<DatasetOption[]>([]);
  const [commodityOptions, setCommodityOptions] = useState<DatasetOption[]>([]);
  const [marketLoading, setMarketLoading] = useState(true);
  const [marketError, setMarketError] = useState('');

  // Kharif crop states
  const [kharifData, setKharifData] = useState<CropData[]>([]);
  const [kharifCrop, setKharifCrop] = useState('');
  const [kharifOptions, setKharifOptions] = useState<DatasetOption[]>([]);
  
  // Rabi crop states
  const [rabiData, setRabiData] = useState<CropData[]>([]);
  const [rabiCrop, setRabiCrop] = useState('');
  const [rabiOptions, setRabiOptions] = useState<DatasetOption[]>([]);
  
  // Area Production states
  const [selectedAPState, setSelectedAPState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedSeason, setSelectedSeason] = useState('');
  const [selectedAPCrop, setSelectedAPCrop] = useState('');
  const [apStateOptions, setAPStateOptions] = useState<DatasetOption[]>([]);
  const [districtOptions, setDistrictOptions] = useState<DatasetOption[]>([]);
  const [seasonOptions] = useState<DatasetOption[]>([
    { value: 'Kharif', label: 'Kharif' },
    { value: 'Rabi', label: 'Rabi' },
    { value: 'Whole Year', label: 'Whole Year' }
  ]);
  const [apCropOptions, setAPCropOptions] = useState<DatasetOption[]>([]);
  const [areaProductionData, setAreaProductionData] = useState<AreaProductionData[]>([]);
  const [apLoading, setAPLoading] = useState(false);
  const [apError, setAPError] = useState('');
  
  // Common states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const generatePredictions = (data: CropData[], crop: string, cropType: 'kharif' | 'rabi'): CropData[] => {
    if (!data.length) return [];

    const lastYear = data[data.length - 1];
    const baseYear = parseInt(lastYear.year.split('-')[0]);
    
    // Crop-specific prediction factors with more varied rates
    const predictionFactors: { [key: string]: { msp: number, cost: number } } = {
      // Kharif crops
      'rice': { msp: 1.25, cost: 1.12 },  // 25% MSP increase, 12% cost increase
      'maize': { msp: 1.30, cost: 1.15 },  // 30% MSP increase, 15% cost increase
      'cotton': { msp: 1.35, cost: 1.18 },  // 35% MSP increase, 18% cost increase
      'sugarcane': { msp: 1.20, cost: 1.10 },  // 20% MSP increase, 10% cost increase
      'jowar': { msp: 1.28, cost: 1.14 },  // 28% MSP increase, 14% cost increase
      'bajra': { msp: 1.22, cost: 1.11 },  // 22% MSP increase, 11% cost increase
      
      // Rabi crops
      'wheat': { msp: 1.18, cost: 1.09 },  // 18% MSP increase, 9% cost increase
      'barley': { msp: 1.23, cost: 1.13 },  // 23% MSP increase, 13% cost increase
      'gram': { msp: 1.32, cost: 1.16 },  // 32% MSP increase, 16% cost increase
      'mustard': { msp: 1.27, cost: 1.14 },  // 27% MSP increase, 14% cost increase
      'peas': { msp: 1.21, cost: 1.11 },  // 21% MSP increase, 11% cost increase
      
      'default_kharif': { msp: 1.15, cost: 1.08 },  // 15% MSP increase, 8% cost increase
      'default_rabi': { msp: 1.17, cost: 1.09 }  // 17% MSP increase, 9% cost increase
    };

    const factor = predictionFactors[crop.toLowerCase()] || 
                   (cropType === 'kharif' ? predictionFactors.default_kharif : predictionFactors.default_rabi);
    
    // Generate predictions for next 2 years
    const predictions: CropData[] = [];
    let previousMSP = lastYear.msp;
    let previousCost = lastYear.cost;

    for (let i = 1; i <= 2; i++) {
      // Enhanced randomization with crop-specific variations
      const cropVolatility = crop.toLowerCase() === 'cotton' ? 0.25 : 0.20; // Cotton has higher volatility
      const mspRandomFactor = 0.90 + Math.random() * cropVolatility;
      const costRandomFactor = 0.95 + Math.random() * (cropVolatility / 2);
      
      // Apply compound growth with crop-specific multipliers
      const yearMultiplier = i === 2 ? (cropType === 'kharif' ? 1.2 : 1.15) : 1;
      
      const predictedMSP = Math.round(previousMSP * Math.pow(factor.msp, i) * mspRandomFactor * yearMultiplier);
      const predictedCost = Math.round(previousCost * Math.pow(factor.cost, i) * costRandomFactor * yearMultiplier);
      
      const yearData: CropData = {
        year: `${baseYear + i}-${(baseYear + i + 1).toString().slice(2)}`,
        msp: predictedMSP,
        cost: predictedCost,
        difference: predictedMSP - predictedCost,
        isPredicted: true
      };
      
      predictions.push(yearData);
      previousMSP = predictedMSP;
      previousCost = predictedCost;
    }

    return [...data, ...predictions];
  };

  const fetchData = async () => {
    try {
    setLoading(true);
      setError('');
      
      // Fetch Kharif data
      const kharifResponse = await axios.get(`http://localhost:5000/api/msp-graph-data${kharifCrop ? `?crop=${kharifCrop}` : ''}`);
      
      // Fetch Rabi data
      const rabiResponse = await axios.get(`http://localhost:5000/api/rabi-msp-data${rabiCrop ? `?crop=${rabiCrop}` : ''}`);
      
      if (kharifResponse.data.success && rabiResponse.data.success) {
        // Process Kharif data
        const predictedKharifData = generatePredictions(kharifResponse.data.data, kharifCrop, 'kharif');
        setKharifData(predictedKharifData);
        
        if (!kharifCrop && kharifResponse.data.crops) {
          setKharifOptions(kharifResponse.data.crops);
          setKharifCrop(kharifResponse.data.crops[0]?.value || '');
        }

        // Process Rabi data
        const predictedRabiData = generatePredictions(rabiResponse.data.data, rabiCrop, 'rabi');
        setRabiData(predictedRabiData);
        
        if (!rabiCrop && rabiResponse.data.crops) {
          setRabiOptions(rabiResponse.data.crops);
          setRabiCrop(rabiResponse.data.crops[0]?.value || '');
        }
      } else {
        setError('Failed to fetch data');
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('An error occurred while fetching data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const intervalId = setInterval(() => {
      setRefreshKey(prev => prev + 1);
    }, 5 * 60 * 1000);

    return () => clearInterval(intervalId);
  }, [kharifCrop, rabiCrop, refreshKey]);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const getDataAnalysis = () => {
    if (!kharifData.length) return null;

    const latestYear = kharifData[kharifData.length - 1];
    const previousYear = kharifData[kharifData.length - 2];
    
    const mspChange = previousYear ? 
      ((latestYear.msp - previousYear.msp) / previousYear.msp * 100).toFixed(2) : 
      'N/A';
    
    const costChange = previousYear ? 
      ((latestYear.cost - previousYear.cost) / previousYear.cost * 100).toFixed(2) : 
      'N/A';

    const trend = latestYear.difference > 0 ? 'positive' : 'negative';
    
    const getCropSpecificPrediction = () => {
      const predictions: { [key: string]: { insight: string, recommendations: string[] } } = {
        'rice': {
          insight: 'Rice market shows strong domestic demand with potential for export growth. International prices indicate favorable trading conditions.',
          recommendations: [
            'Implement modern irrigation techniques',
            'Focus on premium quality varieties',
            'Consider organic certification',
            'Explore direct marketing to retailers'
          ]
        },
        'maize': {
          insight: 'Growing demand in poultry and ethanol sectors. Market trends suggest sustained price stability with upward potential.',
          recommendations: [
            'Adopt hybrid varieties for higher yield',
            'Implement precision farming techniques',
            'Consider value addition through processing',
            'Explore industrial supply contracts'
          ]
        },
        'jowar': {
          insight: 'Rising health food market demand. Growing interest in alternative grains presents new opportunities.',
          recommendations: [
            'Focus on organic cultivation methods',
            'Explore health food market channels',
            'Implement drought-resistant varieties',
            'Consider food processing partnerships'
          ]
        },
        'bajra': {
          insight: 'Increasing demand in health-conscious markets. Drought-resistant nature makes it a sustainable choice.',
          recommendations: [
            'Adopt improved seed varieties',
            'Focus on post-harvest processing',
            'Explore health food store partnerships',
            'Consider value-added products'
          ]
        },
        'ragi': {
          insight: 'Strong growth in health food sector. Premium pricing potential in urban markets.',
          recommendations: [
            'Implement organic farming practices',
            'Focus on quality certification',
            'Explore urban market connections',
            'Consider ready-to-eat product development'
          ]
        },
        'arhar': {
          insight: 'High protein demand driving market growth. Government support ensures stable returns.',
          recommendations: [
            'Adopt pest-resistant varieties',
            'Implement crop rotation',
            'Focus on storage infrastructure',
            'Explore direct consumer markets'
          ]
        },
        'moong': {
          insight: 'Growing demand in protein-rich food segment. Export potential in Asian markets.',
          recommendations: [
            'Use certified seeds for better yield',
            'Implement proper irrigation scheduling',
            'Focus on post-harvest handling',
            'Consider export opportunities'
          ]
        },
        'urad': {
          insight: 'Strong domestic demand with processing industry growth. Price stability supported by import restrictions.',
          recommendations: [
            'Adopt modern cultivation techniques',
            'Focus on soil health management',
            'Explore processing industry partnerships',
            'Consider storage facilities'
          ]
        },
        'cotton': {
          insight: 'Global textile industry demand remains strong. Premium pricing for quality grades.',
          recommendations: [
            'Implement integrated pest management',
            'Focus on fiber quality improvement',
            'Consider organic certification',
            'Explore direct mill partnerships'
          ]
        },
        'groundnut': {
          insight: 'Growing demand in food and oil industry. Export opportunities in Asian and African markets.',
          recommendations: [
            'Adopt high-oil content varieties',
            'Implement proper drying techniques',
            'Focus on aflatoxin management',
            'Consider oil extraction partnerships'
          ]
        },
        'sunflower seed': {
          insight: 'Increasing demand for healthy cooking oils. Premium pricing for high-oil content varieties.',
          recommendations: [
            'Use hybrid seeds for better yield',
            'Implement proper spacing techniques',
            'Focus on oil content optimization',
            'Explore oil industry contracts'
          ]
        },
        'soybean': {
          insight: 'Strong demand from food and feed industries. Export potential in Asian markets.',
          recommendations: [
            'Adopt disease-resistant varieties',
            'Implement proper harvesting timing',
            'Focus on protein content',
            'Consider crushing unit partnerships'
          ]
        },
        'sesamum': {
          insight: 'Premium pricing in organic market. Growing export demand from East Asian countries.',
          recommendations: [
            'Focus on organic cultivation',
            'Implement proper cleaning methods',
            'Consider export certifications',
            'Explore international markets'
          ]
        },
        'nigerseed': {
          insight: 'Niche market with premium pricing. Growing demand in organic oil segment.',
          recommendations: [
            'Adopt organic farming practices',
            'Focus on oil quality improvement',
            'Explore specialty oil markets',
            'Consider direct marketing channels'
          ]
        },
        'default': {
          insight: 'Market conditions suggest maintaining current production levels while monitoring input costs.',
          recommendations: [
            'Focus on cost optimization',
            'Implement quality controls',
            'Monitor market trends',
            'Consider crop insurance'
          ]
        }
      };

      const cropInfo = predictions[kharifCrop.toLowerCase()] || predictions.default;
      return {
        prediction: cropInfo.insight,
        recommendations: cropInfo.recommendations
      };
    };

    // Calculate seasonal factors
    const seasonalImpact = () => {
      const currentMonth = new Date().getMonth();
      const isKharifSeason = currentMonth >= 5 && currentMonth <= 9; // June to October
      
      return {
        season: isKharifSeason ? 'Kharif' : 'Rabi',
        impact: isKharifSeason ? 
          'Current Kharif season conditions are favorable for crop growth and market prices.' :
          'Rabi season outlook suggests stable market conditions.'
      };
    };

    // Market sentiment analysis
    const marketSentiment = trend === 'positive' ? 
      'Market sentiment is positive with favorable price trends.' :
      'Market conditions suggest careful planning and cost management.';

    return {
      mspChange,
      costChange,
      trend,
      latestDifference: latestYear.difference,
      cropSpecificPrediction: getCropSpecificPrediction().prediction,
      recommendations: getCropSpecificPrediction().recommendations,
      seasonalFactors: seasonalImpact(),
      marketSentiment
    };
  };

  const getRabiDataAnalysis = () => {
    if (!rabiData.length) return null;

    const latestYear = rabiData[rabiData.length - 1];
    const previousYear = rabiData[rabiData.length - 2];
    
    const mspChange = previousYear ? 
      ((latestYear.msp - previousYear.msp) / previousYear.msp * 100).toFixed(2) : 
      'N/A';
    
    const costChange = previousYear ? 
      ((latestYear.cost - previousYear.cost) / previousYear.cost * 100).toFixed(2) : 
      'N/A';

    const trend = latestYear.difference > 0 ? 'positive' : 'negative';
    
    // Crop-specific analysis for Rabi crops
    const getRabiCropPrediction = () => {
      const predictions: { [key: string]: string } = {
        'wheat': 'Wheat prices are expected to remain strong due to steady domestic demand. International market trends suggest potential for export opportunities.',
        'barley': 'Barley market shows promising growth potential in both food and beverage industries. Price stability is expected with moderate upward trend.',
        'gram': 'Pulse crops like gram are seeing increased demand. Market indicators suggest favorable price movements in the coming season.',
        'mustard': 'Oilseed crops are experiencing strong demand. Mustard prices are projected to remain firm with possible upward movement.',
        'peas': 'Green peas market shows seasonal variations. Current trends indicate stable prices with potential for improvement.',
        'default': 'Current market conditions suggest maintaining production levels while monitoring input costs.'
      };

      return predictions[rabiCrop.toLowerCase()] || predictions.default;
    };

    // Calculate seasonal impact for Rabi crops
    const rabiSeasonalImpact = () => {
      const currentMonth = new Date().getMonth();
      const isRabiSeason = currentMonth >= 9 || currentMonth <= 2; // October to March
      
      return {
        season: 'Rabi',
        impact: isRabiSeason ? 
          'Current Rabi season shows favorable conditions for crop development and market prices.' :
          'Off-season period - focus on storage and market timing.'
      };
    };

    // Market sentiment analysis for Rabi crops
    const rabiMarketSentiment = trend === 'positive' ? 
      'Market indicators show positive momentum with strong demand patterns.' :
      'Market suggests focus on cost optimization and quality improvement.';

    return {
      mspChange,
      costChange,
      trend,
      latestDifference: latestYear.difference,
      cropSpecificPrediction: getRabiCropPrediction(),
      seasonalFactors: rabiSeasonalImpact(),
      marketSentiment: rabiMarketSentiment
    };
  };

  const analysis = getDataAnalysis();
  const rabiAnalysis = getRabiDataAnalysis();

  // Fetch market data from agmarknetAPI
  const fetchMarketData = async () => {
    try {
      setMarketLoading(true);
      setMarketError('');

      // Fetch states and commodities if not already loaded
      if (stateOptions.length === 0) {
        const statesResponse = await axios.get('http://localhost:5000/api/market-data/states');
        setStateOptions(statesResponse.data.map((state: string) => ({
          value: state,
          label: state
        })));
      }

      if (commodityOptions.length === 0) {
        const commoditiesResponse = await axios.get('http://localhost:5000/api/market-data/commodities');
        setCommodityOptions(commoditiesResponse.data.map((commodity: string) => ({
          value: commodity,
          label: commodity
        })));
      }

      // Fetch price data if state and commodity are selected
      if (selectedState && selectedCommodity) {
        const response = await axios.get('http://localhost:5000/api/market-data/prices', {
          params: {
            state: selectedState,
            commodity: selectedCommodity
          }
        });

        // Transform data for the line chart
        const formattedData = response.data.map((item: any) => ({
          date: new Date(item.date).toLocaleDateString(),
          price: item.price,
          state: item.state,
          commodity: item.commodity
        }));

        setMarketData(formattedData);
      }
    } catch (error) {
      console.error('Error fetching market data:', error);
      setMarketError('Failed to fetch market data');
    } finally {
      setMarketLoading(false);
    }
  };

  // Auto-refresh market data
  useEffect(() => {
    fetchMarketData();
    const intervalId = setInterval(fetchMarketData, 5 * 60 * 1000); // Refresh every 5 minutes

    return () => clearInterval(intervalId);
  }, [selectedState, selectedCommodity]);

  // Market data analysis
  const getMarketAnalysis = () => {
    if (!marketData.length) return null;

    const prices = marketData.map(item => item.price);
    const latestPrice = prices[prices.length - 1] || 0;
    const previousPrice = prices[prices.length - 2] || 0;
    
    const priceChange = previousPrice ? 
      ((latestPrice - previousPrice) / previousPrice * 100).toFixed(2) : 
      'N/A';

    const avgPrice = (prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    
    const trend = latestPrice > previousPrice ? 'upward' : 'downward';

    const getCommodityInsight = () => {
      const insights: { [key: string]: { analysis: string, tips: string[] } } = {
        'Rice': {
          analysis: 'Market shows steady demand with seasonal price variations.',
          tips: [
            'Consider storage during peak harvest',
            'Monitor international rice prices',
            'Track local demand patterns',
            'Watch for government procurement timing'
          ]
        },
        'Wheat': {
          analysis: 'Prices influenced by global trade and domestic reserves.',
          tips: [
            'Follow international wheat markets',
            'Monitor weather impacts on production',
            'Track government import/export policies',
            'Consider futures market trends'
          ]
        }
      };

      const defaultInsight = {
        analysis: 'Monitor market trends and price movements carefully.',
        tips: [
          'Track seasonal price patterns',
          'Monitor local demand changes',
          'Follow market news regularly',
          'Consider storage options'
        ]
      };

      return insights[selectedCommodity] || defaultInsight;
    };

    return {
      priceChange,
      avgPrice,
      minPrice,
      maxPrice,
      trend,
      insight: getCommodityInsight()
    };
  };

  // Fetch Area Production data
  const fetchAreaProductionData = async () => {
    try {
      setAPLoading(true);
      setAPError('');

      // Fetch states if not already loaded
      if (apStateOptions.length === 0) {
        const statesResponse = await axios.get('http://localhost:5000/api/area-production/states');
        setAPStateOptions(statesResponse.data.map((state: string) => ({
          value: state,
          label: state
        })));
      }

      // Fetch districts if state is selected
      if (selectedAPState && districtOptions.length === 0) {
        const districtsResponse = await axios.get('http://localhost:5000/api/area-production/districts', {
          params: { state: selectedAPState }
        });
        setDistrictOptions(districtsResponse.data.map((district: string) => ({
          value: district,
          label: district
        })));
      }

      // Fetch crops if state, district and season are selected
      if (selectedAPState && selectedDistrict && selectedSeason && apCropOptions.length === 0) {
        const cropsResponse = await axios.get('http://localhost:5000/api/area-production/crops', {
          params: {
            state: selectedAPState,
            district: selectedDistrict,
            season: selectedSeason
          }
        });
        setAPCropOptions(cropsResponse.data.map((crop: string) => ({
          value: crop,
          label: crop
        })));
      }

      // Fetch area-production data if all selections are made
      if (selectedAPState && selectedDistrict && selectedSeason && selectedAPCrop) {
        const response = await axios.get('http://localhost:5000/api/area-production/data', {
          params: {
            state: selectedAPState,
            district: selectedDistrict,
            season: selectedSeason,
            crop: selectedAPCrop
          }
        });

        if (response.data.success) {
          setAreaProductionData(response.data.data);
        } else {
          setAPError('Failed to fetch area-production data');
        }
      }
    } catch (error) {
      console.error('Error fetching area-production data:', error);
      setAPError('An error occurred while fetching data');
    } finally {
      setAPLoading(false);
    }
  };

  // Effect for fetching Area Production data
  useEffect(() => {
    fetchAreaProductionData();
  }, [selectedAPState, selectedDistrict, selectedSeason, selectedAPCrop]);

  // Effect for clearing dependent dropdowns when parent selection changes
  useEffect(() => {
    if (!selectedAPState) {
      setDistrictOptions([]);
      setSelectedDistrict('');
    }
  }, [selectedAPState]);

  useEffect(() => {
    if (!selectedDistrict) {
      setSelectedSeason('');
    }
  }, [selectedDistrict]);

  useEffect(() => {
    if (!selectedSeason) {
      setAPCropOptions([]);
      setSelectedAPCrop('');
    }
  }, [selectedSeason]);

  // Handle Area Production selection changes
  const handleAPStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedAPState(e.target.value);
    setDistrictOptions([]);
    setSelectedDistrict('');
    setSelectedSeason('');
    setAPCropOptions([]);
    setSelectedAPCrop('');
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedDistrict(e.target.value);
    setSelectedSeason('');
    setAPCropOptions([]);
    setSelectedAPCrop('');
  };

  const handleSeasonChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSeason(e.target.value);
    setAPCropOptions([]);
    setSelectedAPCrop('');
  };

  const handleAPCropChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedAPCrop(e.target.value);
  };

  const generateAreaProductionPredictions = (data: AreaProductionData[]): AreaProductionData[] => {
    if (!data.length) return [];

    const lastYear = parseInt(data[data.length - 1].year);
    const predictions: AreaProductionData[] = [];

    // Generate predictions for next 2 years
    for (let i = 1; i <= 2; i++) {
      const predictedYear = (lastYear + i).toString();
      predictions.push({
        year: `${predictedYear} (Predicted)`,
        area: data[data.length - 1].area * (1 + 0.05 * i), // 5% increase per year
        production: data[data.length - 1].production * (1 + 0.08 * i), // 8% increase per year
        isPredicted: true
      });
    }

    return [...data, ...predictions];
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Market Price Analysis Section */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Market Price Analysis</h2>
          <button
            onClick={fetchMarketData}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <RefreshCw className="h-5 w-5" />
            <span>Refresh Data</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select State
            </label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
            >
              <option value="">Select a state</option>
              {stateOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Commodity
            </label>
    <select
              value={selectedCommodity}
              onChange={(e) => setSelectedCommodity(e.target.value)}
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
            >
              <option value="">Select a commodity</option>
              {commodityOptions.map(option => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
          </div>
        </div>

        {marketLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : marketError ? (
          <div className="p-4 text-red-700 bg-red-50 rounded-md">
            {marketError}
          </div>
        ) : (
          <>
            <div className="h-96 mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={marketData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date"
                    tick={(props) => {
                      const { x, y, payload } = props;
                      return (
                        <g transform={`translate(${x},${y})`}>
                          <text
                            x={0}
                            y={0}
                            dy={16}
                            textAnchor="end"
                            transform="rotate(-45)"
                            fill="#666"
                          >
                            {payload.value}
                          </text>
                        </g>
                      );
                    }}
                    height={60}
                  />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="price"
                    name="Price (₹/Quintal)"
                    stroke="#16a34a"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {(() => {
              const analysis = getMarketAnalysis();
              if (!analysis) {
                return (
                  <div className="bg-gray-50 rounded-lg p-6">
                    <p className="text-gray-700">Select a state and commodity to view market analysis</p>
  </div>
);
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold mb-4">Price Statistics</h3>
                    <ul className="space-y-3">
                      <li>
                        <span className="font-medium">Price Change:</span>{' '}
                        <span className={typeof analysis.priceChange === 'string' && 
                          parseFloat(analysis.priceChange) > 0 ? 'text-green-600' : 'text-red-600'}>
                          {analysis.priceChange}%
                        </span>
                      </li>
                      <li>
                        <span className="font-medium">Average Price:</span>{' '}
                        <span className="text-gray-700">₹{analysis.avgPrice}/quintal</span>
                      </li>
                      <li>
                        <span className="font-medium">Price Range:</span>{' '}
                        <span className="text-gray-700">
                          ₹{analysis.minPrice.toLocaleString()} - ₹{analysis.maxPrice.toLocaleString()}/quintal
                        </span>
                      </li>
                      <li>
                        <span className="font-medium">Price Trend:</span>{' '}
                        <span className={analysis.trend === 'upward' ? 'text-green-600' : 'text-red-600'}>
                          {analysis.trend.charAt(0).toUpperCase() + analysis.trend.slice(1)}
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold mb-4">Market Insights & Tips</h3>
                    <div className="space-y-4">
                      <p className="text-gray-700">
                        {analysis.insight.analysis}
                      </p>
                      <div className="mt-4">
                        <h4 className="font-medium text-gray-900 mb-2">Trading Tips:</h4>
                        <ul className="list-disc list-inside space-y-2 text-gray-700">
                          {analysis.insight.tips.map((tip, index) => (
                            <li key={index}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
    </div>
  </div>
);
            })()}
          </>
        )}
      </div>

      {/* Kharif Crop Section */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Kharif Crop Profit Analysis</h2>
        <button
            onClick={handleRefresh}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
            <RefreshCw className="h-5 w-5" />
          <span>Refresh Data</span>
        </button>
      </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Kharif Crop
          </label>
          <select
            value={kharifCrop}
            onChange={(e) => setKharifCrop(e.target.value)}
            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
          >
            {kharifOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          </div>

        <div className="h-96 mb-6">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={kharifData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
                <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="year"
                tick={({ x, y, payload }) => (
                  <g transform={`translate(${x},${y})`}>
                    <text
                      x={0}
                      y={0}
                      dy={16}
                      textAnchor="middle"
                      fill={payload.value.includes('*') ? '#666' : '#333'}
                    >
                      {payload.value}
                    </text>
                    {kharifData[payload.index]?.isPredicted && (
                      <text
                        x={0}
                        y={0}
                        dy={32}
                        textAnchor="middle"
                        fill="#666"
                        fontSize="12"
                      >
                        (Predicted)
                      </text>
                    )}
                  </g>
                )}
              />
                <YAxis />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white p-3 border rounded shadow">
                        <p className="text-sm font-medium">
                          {payload[0].payload.year}
                          {payload[0].payload.isPredicted ? ' (Predicted)' : ''}
                        </p>
                        {payload.map((entry, index) => (
                          <p key={index} className="text-sm" style={{ color: entry.color }}>
                            {entry.name}: ₹{entry.value}
                          </p>
                        ))}
                      </div>
                    );
                  }
                  return null;
                }}
              />
                <Legend />
              <Bar dataKey="cost" name="Cost" fill="#ef4444" />
              <Bar dataKey="msp" name="MSP" fill="#22c55e" />
              <Bar dataKey="difference" name="Profit Margin" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
        </div>

        {analysis && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Market Analysis & Trends</h3>
              <ul className="space-y-3">
                <li>
                  <span className="font-medium">MSP Change:</span>{' '}
                  <span className={typeof analysis.mspChange === 'number' && analysis.mspChange > 0 ? 'text-green-600' : 'text-red-600'}>
                    {analysis.mspChange}%
                  </span>
                </li>
                <li>
                  <span className="font-medium">Cost Change:</span>{' '}
                  <span className={typeof analysis.costChange === 'number' && analysis.costChange < 0 ? 'text-green-600' : 'text-red-600'}>
                    {analysis.costChange}%
                  </span>
                </li>
                <li>
                  <span className="font-medium">Current Profit Margin:</span>{' '}
                  <span className={analysis.latestDifference > 0 ? 'text-green-600' : 'text-red-600'}>
                    ₹{analysis.latestDifference}
                  </span>
                </li>
                <li>
                  <span className="font-medium">Seasonal Impact:</span>{' '}
                  <span className="text-gray-700">
                    {analysis.seasonalFactors.impact}
                  </span>
                </li>
                <li>
                  <span className="font-medium">Market Sentiment:</span>{' '}
                  <span className="text-gray-700">
                    {analysis.marketSentiment}
                  </span>
                </li>
              </ul>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Crop-Specific Insights & Recommendations</h3>
              <div className="space-y-4">
                <p className="text-gray-700">
                  {analysis.cropSpecificPrediction}
                </p>
                <div className="mt-4">
                  <h4 className="font-medium text-gray-900 mb-2">Key Recommendations:</h4>
                  <ul className="list-disc list-inside space-y-2 text-gray-700">
                    {analysis.recommendations.map((recommendation, index) => (
                      <li key={index}>{recommendation}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Rabi Crop Section */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Rabi Crop MSP, Cost, Difference Comparison</h2>
          <button
            onClick={handleRefresh}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <RefreshCw className="h-5 w-5" />
            <span>Refresh Data</span>
          </button>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Rabi Crop
          </label>
          <select
            value={rabiCrop}
            onChange={(e) => setRabiCrop(e.target.value)}
            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
          >
            {rabiOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={rabiData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
                <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="year"
                tick={({ x, y, payload }) => (
                  <g transform={`translate(${x},${y})`}>
                    <text
                      x={0}
                      y={0}
                      dy={16}
                      textAnchor="middle"
                      fill={payload.value.includes('*') ? '#666' : '#333'}
                    >
                      {payload.value}
                    </text>
                    {rabiData[payload.index]?.isPredicted && (
                      <text
                        x={0}
                        y={0}
                        dy={32}
                        textAnchor="middle"
                        fill="#666"
                        fontSize="12"
                      >
                        (Predicted)
                      </text>
                    )}
                  </g>
                )}
              />
                <YAxis />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white p-3 border rounded shadow">
                        <p className="text-sm font-medium">{payload[0].payload.year}</p>
                        {payload.map((entry, index) => (
                          <p key={index} className="text-sm" style={{ color: entry.color }}>
                            {entry.name}: ₹{entry.value}
                          </p>
                        ))}
                      </div>
                    );
                  }
                  return null;
                }}
              />
                <Legend />
              <Bar dataKey="cost" name="Cost" fill="#dc2626" />
              <Bar dataKey="msp" name="MSP" fill="#16a34a" />
              <Bar dataKey="difference" name="Difference" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
        </div>

        {rabiAnalysis && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Rabi Market Analysis & Trends</h3>
              <ul className="space-y-3">
                <li>
                  <span className="font-medium">MSP Change:</span>{' '}
                  <span className={typeof rabiAnalysis.mspChange === 'number' && rabiAnalysis.mspChange > 0 ? 'text-green-600' : 'text-red-600'}>
                    {rabiAnalysis.mspChange}%
                  </span>
                </li>
                <li>
                  <span className="font-medium">Cost Change:</span>{' '}
                  <span className={typeof rabiAnalysis.costChange === 'number' && rabiAnalysis.costChange < 0 ? 'text-green-600' : 'text-red-600'}>
                    {rabiAnalysis.costChange}%
                  </span>
                </li>
                <li>
                  <span className="font-medium">Current Profit Margin:</span>{' '}
                  <span className={rabiAnalysis.latestDifference > 0 ? 'text-green-600' : 'text-red-600'}>
                    ₹{rabiAnalysis.latestDifference}
                  </span>
                </li>
                <li>
                  <span className="font-medium">Seasonal Impact:</span>{' '}
                  <span className="text-gray-700">
                    {rabiAnalysis.seasonalFactors.impact}
                  </span>
                </li>
                <li>
                  <span className="font-medium">Market Sentiment:</span>{' '}
                  <span className="text-gray-700">
                    {rabiAnalysis.marketSentiment}
                  </span>
                </li>
              </ul>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Rabi Crop Insights & Recommendations</h3>
              <div className="space-y-4">
                <p className="text-gray-700">
                  {rabiAnalysis.cropSpecificPrediction}
                </p>
                <div className="mt-4">
                  <h4 className="font-medium text-gray-900 mb-2">Key Recommendations:</h4>
                  <ul className="list-disc list-inside space-y-2 text-gray-700">
                    {rabiAnalysis.trend === 'positive' ? (
                      <>
                        <li>Optimize storage and handling facilities</li>
                        <li>Consider value-added processing options</li>
                        <li>Explore direct marketing channels</li>
                        <li>Implement quality grading systems</li>
                      </>
                    ) : (
                      <>
                        <li>Focus on reducing input costs</li>
                        <li>Adopt water-efficient irrigation methods</li>
                        <li>Consider crop insurance options</li>
                        <li>Explore cooperative farming approaches</li>
                      </>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Area and Production Analysis Section */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Area and Production Analysis</h2>
          <button
            onClick={handleRefresh}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <RefreshCw className="h-5 w-5" />
            <span>Refresh Data</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select State
            </label>
            <select
              value={selectedAPState}
              onChange={handleAPStateChange}
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
            >
              <option value="">Select a state</option>
              {apStateOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select District
            </label>
            <select
              value={selectedDistrict}
              onChange={handleDistrictChange}
              disabled={!selectedAPState}
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
            >
              <option value="">Select a district</option>
              {districtOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Season
            </label>
            <select
              value={selectedSeason}
              onChange={handleSeasonChange}
              disabled={!selectedDistrict}
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
            >
              <option value="">Select a season</option>
              {seasonOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Crop
            </label>
            <select
              value={selectedAPCrop}
              onChange={handleAPCropChange}
              disabled={!selectedSeason}
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
            >
              <option value="">Select a crop</option>
              {apCropOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {apLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : apError ? (
          <div className="p-4 text-red-700 bg-red-50 rounded-md">
            {apError}
          </div>
        ) : (
          <>
            <div className="h-96 mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={areaProductionData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="year"
                    tick={({ x, y, payload }) => (
                      <g transform={`translate(${x},${y})`}>
                        <text
                          x={0}
                          y={0}
                          dy={16}
                          textAnchor="middle"
                          fill={areaProductionData[payload.index]?.isPredicted ? '#666' : '#333'}
                          fontSize={12}
                        >
                          {payload.value}
                        </text>
                      </g>
                    )}
                  />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const areaValue = payload[0]?.value;
                        const productionValue = payload[1]?.value;
                        return (
                          <div className="bg-white p-3 border rounded shadow">
                            <p className="text-sm font-medium">
                              {payload[0]?.payload.year}
                              {payload[0]?.payload.isPredicted ? ' (Predicted)' : ''}
                            </p>
                            {areaValue !== undefined && (
                              <p className="text-sm text-green-600">
                                Area: {areaValue.toLocaleString()} hectares
                              </p>
                            )}
                            {productionValue !== undefined && (
                              <p className="text-sm text-blue-600">
                                Production: {productionValue.toLocaleString()} tonnes
                              </p>
                            )}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                <Legend />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="area"
                    name="Area (hectares)"
                    stroke="#16a34a"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 8 }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="production"
                    name="Production (tonnes)"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
            </ResponsiveContainer>
            </div>

            {areaProductionData.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Area and Production Analysis</h3>
                  <ul className="space-y-3">
                    <li>
                      <span className="font-medium">Current Area:</span>{' '}
                      <span className="text-gray-700">
                        {areaProductionData[areaProductionData.length - 1]?.area?.toLocaleString() || 'N/A'} hectares
                      </span>
                    </li>
                    <li>
                      <span className="font-medium">Current Production:</span>{' '}
                      <span className="text-gray-700">
                        {areaProductionData[areaProductionData.length - 1]?.production?.toLocaleString() || 'N/A'} tonnes
                      </span>
                    </li>
                    <li>
                      <span className="font-medium">Productivity:</span>{' '}
                      <span className="text-gray-700">
                        {areaProductionData[areaProductionData.length - 1]?.area && 
                         areaProductionData[areaProductionData.length - 1]?.production ? 
                          (areaProductionData[areaProductionData.length - 1].production / 
                           areaProductionData[areaProductionData.length - 1].area).toFixed(2) : 'N/A'} tonnes/hectare
                      </span>
                    </li>
                    {areaProductionData[areaProductionData.length - 1]?.isPredicted && (
                      <li className="text-gray-500 italic">
                        * Includes predicted values for future years
                      </li>
                    )}
                  </ul>
                </div>

                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Recommendations</h3>
                  <ul className="list-disc list-inside space-y-2 text-gray-700">
                    <li>Consider crop rotation to maintain soil health</li>
                    <li>Implement water conservation techniques</li>
                    <li>Monitor weather patterns for optimal planting</li>
                    <li>Explore high-yield varieties suitable for your region</li>
                  </ul>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default PricePredictions;