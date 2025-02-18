import React, { useState } from 'react';
import BuyPosts from './BuyPosts';
import SellAtMSP from './SellAtMSP';
import CreateSellingPost from './CreateSellingPost';
import TransactionHistory from './TransactionHistory';

function BuyerSellerMarketplace() {
  const [activeTab, setActiveTab] = useState<'buy' | 'sell-msp' | 'create-post' | 'history'>('buy');

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Buyer/Seller Marketplace</h1>
      
      {/* Tab Navigation */}
      <div className="flex space-x-4 mb-8">
        <button
          onClick={() => setActiveTab('buy')}
          className={`px-4 py-2 rounded-lg ${
            activeTab === 'buy'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Buy Crops
        </button>
        <button
          onClick={() => setActiveTab('sell-msp')}
          className={`px-4 py-2 rounded-lg ${
            activeTab === 'sell-msp'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Sell at MSP
        </button>
        <button
          onClick={() => setActiveTab('create-post')}
          className={`px-4 py-2 rounded-lg ${
            activeTab === 'create-post'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Create Selling Post
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-lg ${
            activeTab === 'history'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          History
        </button>
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-lg shadow">
        {activeTab === 'buy' && <BuyPosts />}
        {activeTab === 'sell-msp' && <SellAtMSP />}
        {activeTab === 'create-post' && <CreateSellingPost />}
        {activeTab === 'history' && <TransactionHistory />}
      </div>
    </div>
  );
}

export default BuyerSellerMarketplace;
