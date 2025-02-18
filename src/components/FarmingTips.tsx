import React, { useState, useEffect } from 'react';
import { Lightbulb } from 'lucide-react';

const tips = [
  {
    title: "Water Conservation",
    tip: "Use drip irrigation to reduce water wastage and improve efficiency. This can save up to 40-80% water compared to conventional irrigation methods.",
    category: "Irrigation"
  },
  {
    title: "Natural Pest Control",
    tip: "Plant marigolds around your crops - they naturally repel harmful insects while attracting beneficial ones like ladybugs.",
    category: "Pest Management"
  },
  {
    title: "Soil Health",
    tip: "Rotate your crops annually to prevent soil depletion and reduce pest and disease problems.",
    category: "Soil Management"
  },
  {
    title: "Organic Fertilizer",
    tip: "Use composted manure to improve soil structure and provide essential nutrients to your crops.",
    category: "Fertilization"
  },
  {
    title: "Weather Protection",
    tip: "Install windbreaks to protect crops from strong winds and reduce soil erosion.",
    category: "Climate Management"
  },
  {
    title: "Seed Selection",
    tip: "Choose disease-resistant varieties of seeds suitable for your local climate to ensure better yields.",
    category: "Planning"
  },
  {
    title: "Mulching Benefits",
    tip: "Apply organic mulch to conserve moisture, suppress weeds, and regulate soil temperature.",
    category: "Soil Management"
  },
  {
    title: "Harvest Timing",
    tip: "Harvest crops early in the morning when temperatures are cool to maintain freshness and quality.",
    category: "Harvesting"
  },
  {
    title: "Natural Pollination",
    tip: "Plant flowering herbs to attract pollinators like bees and butterflies to your farm.",
    category: "Biodiversity"
  },
  {
    title: "Storage Practices",
    tip: "Store grains in airtight containers with neem leaves to prevent pest infestation.",
    category: "Post-Harvest"
  },
  {
    title: "Sustainable Weed Control",
    tip: "Use cover crops to suppress weed growth and improve soil fertility naturally.",
    category: "Weed Management"
  },
  {
    title: "Water Quality",
    tip: "Test your irrigation water regularly for pH and mineral content to ensure optimal crop growth.",
    category: "Irrigation"
  },
  {
    title: "Climate Adaptation",
    tip: "Monitor local weather forecasts and adjust planting schedules accordingly to avoid crop damage.",
    category: "Planning"
  },
  {
    title: "Organic Disease Control",
    tip: "Spray a mixture of neem oil and water to control fungal diseases naturally.",
    category: "Disease Management"
  },
  {
    title: "Soil Testing",
    tip: "Conduct soil tests before each growing season to optimize fertilizer application.",
    category: "Soil Management"
  }
];

function FarmingTips() {
  const [currentTip, setCurrentTip] = useState<typeof tips[0] | null>(null);

  const getRandomTip = () => {
    const randomIndex = Math.floor(Math.random() * tips.length);
    setCurrentTip(tips[randomIndex]);
  };

  useEffect(() => {
    getRandomTip();
  }, []);

  if (!currentTip) return null;

  return (
    <div className="bg-green-50 rounded-lg shadow-lg p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 opacity-10">
        <Lightbulb size={128} />
      </div>
      
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <div className="bg-green-100 rounded-full p-3">
            <Lightbulb className="h-6 w-6 text-green-600" />
          </div>
        </div>
        
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {currentTip.title}
          </h3>
          <p className="text-gray-600 mb-3">
            {currentTip.tip}
          </p>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
              {currentTip.category}
            </span>
            <button
              onClick={getRandomTip}
              className="text-green-600 hover:text-green-700 text-sm font-medium flex items-center space-x-1"
            >
              <span>Next Tip</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FarmingTips;
