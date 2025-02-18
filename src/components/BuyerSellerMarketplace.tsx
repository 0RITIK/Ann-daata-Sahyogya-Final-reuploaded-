import React, { useState } from 'react';
import SellAtMSP from './SellAtMSP';
import CreatePost from './CreatePost';
import BuyPosts from './BuyPosts';
import MarketplaceHistory from './MarketplaceHistory';

function BuyerSellerMarketplace() {
  const [activeTab, setActiveTab] = useState<'buy' | 'sell-msp' | 'create-post' | 'history'>('buy');

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Buyer/Seller Marketplace</h1>
      
      {/* Navigation Tabs */}
      <div className="flex space-x-4 mb-8">
        <button
          className={`px-4 py-2 rounded-lg ${
            activeTab === 'buy' ? 'bg-green-600 text-white' : 'bg-gray-200'
          }`}
          onClick={() => setActiveTab('buy')}
        >
          Buy Crops
        </button>
        <button
          className={`px-4 py-2 rounded-lg ${
            activeTab === 'sell-msp' ? 'bg-green-600 text-white' : 'bg-gray-200'
          }`}
          onClick={() => setActiveTab('sell-msp')}
        >
          Sell at MSP
        </button>
        <button
          className={`px-4 py-2 rounded-lg ${
            activeTab === 'create-post' ? 'bg-green-600 text-white' : 'bg-gray-200'
          }`}
          onClick={() => setActiveTab('create-post')}
        >
          Create Selling Post
        </button>
        <button
          className={`px-4 py-2 rounded-lg ${
            activeTab === 'history' ? 'bg-green-600 text-white' : 'bg-gray-200'
          }`}
          onClick={() => setActiveTab('history')}
        >
          History
        </button>
      </div>

      {/* Content based on active tab */}
      <div className="mt-6">
        {activeTab === 'buy' && <BuyPosts />}
        {activeTab === 'sell-msp' && <SellAtMSP />}
        {activeTab === 'create-post' && <CreatePost />}
        {activeTab === 'history' && <MarketplaceHistory />}
      </div>
    </div>
  );
}

export default BuyerSellerMarketplace;
