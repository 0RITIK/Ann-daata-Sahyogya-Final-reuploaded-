import { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import kharifData from '../../msp graph/datafile (3).json';  // Update the import path

interface CropData {
  year: string;
  cost: number;
  msp: number;
  profitMargin: number;
}

const KharifProfitAnalysis = () => {
  const [selectedCrop, setSelectedCrop] = useState('Nigerseed');
  const [cropData, setCropData] = useState<CropData[]>([]);

  useEffect(() => {
    try {
      // Directly use the imported JSON data
      setCropData(kharifData[selectedCrop] || []);
    } catch (error) {
      console.error('Error loading crop data:', error);
    }
  }, [selectedCrop]);

  const chartData = {
    labels: cropData.map(d => d.year),
    datasets: [
      {
        label: 'Cost',
        data: cropData.map(d => d.cost),
        backgroundColor: '#EF4444', // Red
        barPercentage: 0.7,
      },
      {
        label: 'MSP',
        data: cropData.map(d => d.msp),
        backgroundColor: '#10B981', // Green
        barPercentage: 0.7,
      },
      {
        label: 'Profit Margin',
        data: cropData.map(d => d.profitMargin),
        backgroundColor: '#3B82F6', // Blue
        barPercentage: 0.7,
      }
    ]
  };

  // Rest of your component code remains the same
  // ...
};

export default KharifProfitAnalysis; 