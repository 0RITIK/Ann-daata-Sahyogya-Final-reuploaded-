import React, { useState, useEffect } from 'react';
import { Cpu } from 'lucide-react';

const modernTips = [
  {
    title: "Smart Irrigation Systems",
    tip: "Implement IoT-based irrigation systems that use soil moisture sensors to automatically water crops when needed, reducing water usage by up to 30%.",
    category: "Smart Technology"
  },
  {
    title: "Drone Crop Monitoring",
    tip: "Use drones equipped with multispectral cameras to monitor crop health, detect diseases early, and create precise field maps for targeted treatments.",
    category: "Precision Agriculture"
  },
  {
    title: "Vertical Farming",
    tip: "Maximize space by growing crops vertically in controlled environments using LED lighting and hydroponic systems, perfect for urban farming.",
    category: "Urban Agriculture"
  },
  {
    title: "AI-Powered Pest Detection",
    tip: "Deploy AI cameras and sensors to identify pest infestations early, enabling targeted and minimal pesticide use.",
    category: "Pest Management"
  },
  {
    title: "Automated Climate Control",
    tip: "Use smart greenhouse systems that automatically adjust temperature, humidity, and ventilation based on crop requirements.",
    category: "Climate Control"
  },
  {
    title: "Blockchain Traceability",
    tip: "Implement blockchain technology to track produce from farm to table, ensuring food safety and transparency in the supply chain.",
    category: "Supply Chain"
  },
  {
    title: "Robotic Harvesting",
    tip: "Utilize robotic harvesters for consistent and efficient crop collection, reducing labor costs and improving harvest timing.",
    category: "Automation"
  },
  {
    title: "Smart Soil Analysis",
    tip: "Use portable soil analyzers and IoT sensors to get real-time data on soil nutrients, pH, and moisture levels for optimal fertilization.",
    category: "Soil Management"
  },
  {
    title: "Hydroponics Automation",
    tip: "Implement automated hydroponic systems with nutrient monitoring and pH control for consistent, high-yield crop production.",
    category: "Hydroponics"
  },
  {
    title: "Weather AI Integration",
    tip: "Utilize AI-powered weather forecasting systems to predict micro-climate changes and protect crops from adverse weather conditions.",
    category: "Weather Management"
  },
  {
    title: "Smart Crop Selection",
    tip: "Use big data analytics to determine optimal crop rotation patterns and varieties based on market demand and growing conditions.",
    category: "Data Analytics"
  },
  {
    title: "Energy-Efficient LEDs",
    tip: "Install smart LED growing lights that adjust intensity and spectrum based on plant growth stages to optimize energy usage.",
    category: "Energy Efficiency"
  },
  {
    title: "Mobile Farm Management",
    tip: "Use mobile apps to monitor and control farm operations remotely, from irrigation scheduling to equipment maintenance.",
    category: "Digital Management"
  },
  {
    title: "Precision Seeding",
    tip: "Employ GPS-guided precision seeding equipment to optimize plant spacing and reduce seed waste.",
    category: "Precision Agriculture"
  },
  {
    title: "Smart Storage Solutions",
    tip: "Implement IoT-enabled storage facilities that monitor temperature, humidity, and ethylene levels to extend produce shelf life.",
    category: "Post-Harvest"
  }
];

function ModernFarmingTips() {
  const [currentTip, setCurrentTip] = useState<typeof modernTips[0] | null>(null);

  const getRandomTip = () => {
    const randomIndex = Math.floor(Math.random() * modernTips.length);
    setCurrentTip(modernTips[randomIndex]);
  };

  useEffect(() => {
    getRandomTip();
  }, []);

  if (!currentTip) return null;

  return (
    <div className="bg-indigo-50 rounded-lg shadow-lg p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 opacity-10">
        <Cpu size={128} />
      </div>
      
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <div className="bg-indigo-100 rounded-full p-3">
            <Cpu className="h-6 w-6 text-indigo-600" />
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
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
              {currentTip.category}
            </span>
            <button
              onClick={getRandomTip}
              className="text-indigo-600 hover:text-indigo-700 text-sm font-medium flex items-center space-x-1"
            >
              <span>Next Tip</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModernFarmingTips;
