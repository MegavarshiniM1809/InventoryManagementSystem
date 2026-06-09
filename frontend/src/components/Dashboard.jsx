import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [selectedFilter, setSelectedFilter] = useState('This Month');
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  // Sample data for charts with Indian Rupee values
  const monthlySalesData = [
    { date: '1', sales: 8500 },
    { date: '5', sales: 12000 },
    { date: '10', sales: 15800 },
    { date: '15', sales: 22000 },
    { date: '20', sales: 28500 },
    { date: '25', sales: 31200 },
    { date: '30', sales: 35600 },
  ];

  const allProductSalesData = [
    { date: '1', sales: 6500 },
    { date: '5', sales: 9800 },
    { date: '10', sales: 13200 },
    { date: '15', sales: 18500 },
    { date: '20', sales: 24200 },
    { date: '25', sales: 27800 },
    { date: '30', sales: 31600 },
  ];

  const yourSalesData = [
    { date: '1', sales: 5200 },
    { date: '5', sales: 7800 },
    { date: '10', sales: 10500 },
    { date: '15', sales: 14800 },
    { date: '20', sales: 19200 },
    { date: '25', sales: 22100 },
    { date: '30', sales: 235600 },
  ];

  const filters = ['Today', 'This Week', 'This Month'];
  const categories = ['All Categories', 'LED Lights', 'Switches', 'Wires', 'MCBs', 'Fans', 'Motors'];

  return (
    <div className="min-h-screen bg-[#f5f6f8] p-6 ml-64">
      {/* Top Header Section */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Hi, here's what's happening in your electrical shop
        </h1>
        
        <div className="flex gap-3">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                selectedFilter === filter
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {filter}
            </button>
          ))}
          
          <div className="relative">
            <button
              onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
              className="px-4 py-2 rounded-lg bg-white text-gray-700 hover:bg-gray-100 transition-colors flex items-center gap-2"
            >
              All Categories
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {showCategoryDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg z-10">
                {categories.map((category) => (
                  <button
                    key={category}
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100 first:font-semibold"
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* First Row - 3 Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {/* Monthly Sales Summary Card */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-gray-600 text-sm mb-2">This month your shop has sold</h3>
          <div className="text-3xl font-bold text-gray-800 mb-3">₹2,35,600</div>
          <p className="text-sm text-green-600">
            ₹18,500 more than last month
          </p>
        </div>

        {/* All Product Sales Chart Card */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-gray-600 text-sm mb-4">All Product Sales</h3>
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={allProductSalesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
              <Line 
                type="monotone" 
                dataKey="sales" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={{ fill: '#3b82f6', r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Sales Statistics Card */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-gray-600 text-sm mb-4">Sales Statistics</h3>
          <div className="space-y-3">
            <div>
              <div className="text-sm text-gray-600">Average Sale Value</div>
              <div className="text-xl font-semibold text-gray-800">₹1,850</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Average Items per Sale</div>
              <div className="text-xl font-semibold text-gray-800">3 items</div>
            </div>
          </div>
        </div>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left - Large Sales Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-6">Your Sales this Month</h3>
          
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={yourSalesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
              <Line 
                type="monotone" 
                dataKey="sales" 
                stroke="#10b981" 
                strokeWidth={2}
                dot={{ fill: '#10b981', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>

          {/* Stats below chart */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t">
            <div>
              <div className="text-sm text-gray-600 mb-1">Monthly Sales Target</div>
              <div className="text-xl font-semibold text-gray-800">₹3,00,000</div>
            </div>
            
            <div>
              <div className="text-sm text-gray-600 mb-1">Average Daily Sales</div>
              <div className="text-xl font-semibold text-gray-800">₹7,850</div>
            </div>
            
            <div>
              <div className="text-sm text-gray-600 mb-1">Average Items per Order</div>
              <div className="text-xl font-semibold text-gray-800">4</div>
            </div>
          </div>
        </div>

        {/* Right Column - 2 Stacked Cards */}
        <div className="space-y-6">
          {/* Stock Transfer Card */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h4 className="font-semibold text-gray-800 mb-3">Transfer</h4>
            <p className="text-sm text-gray-600 mb-3">1 stock transfer waiting to be received</p>
            
            <div className="border rounded-lg p-3 mb-4">
              <div className="font-medium text-gray-800">LED Panel Light</div>
              <div className="text-sm text-gray-600">20 pcs</div>
              <div className="text-xs text-gray-500 mt-1">Main Warehouse → Shop Store</div>
            </div>
            
            <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
              View Transfer
            </button>
          </div>

          {/* Purchase Orders Card */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h4 className="font-semibold text-gray-800 mb-3">Purchase Orders</h4>
            <p className="text-sm text-gray-600 mb-3">6 dispatched orders waiting to be received</p>
            
            {/* Electrical product icons */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span className="text-xs text-gray-600 absolute bottom-1">Switch</span>
              </div>
              <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center relative">
                <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                </svg>
                <span className="text-xs text-gray-600 absolute bottom-1">MCB</span>
              </div>
              <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center relative">
                <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <span className="text-xs text-gray-600 absolute bottom-1">LED Bulb</span>
              </div>
              <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center relative">
                <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
                <span className="text-xs text-gray-600 absolute bottom-1">Wire</span>
              </div>
              <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center relative">
                <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                <span className="text-xs text-gray-600 absolute bottom-1">Fan</span>
              </div>
              <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center relative">
                <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-xs text-gray-600 absolute bottom-1">Motor</span>
              </div>
            </div>
            
            <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
              View Orders
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
