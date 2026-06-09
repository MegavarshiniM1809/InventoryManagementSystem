import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [selectedFilter, setSelectedFilter] = useState('This Month');
  const [showOutletDropdown, setShowOutletDropdown] = useState(false);

  // Sample data for charts
  const monthlySalesData = [
    { date: 'Apr 1', sales: 4200 },
    { date: 'Apr 5', sales: 4800 },
    { date: 'Apr 10', sales: 5200 },
    { date: 'Apr 15', sales: 6100 },
    { date: 'Apr 20', sales: 7500 },
    { date: 'Apr 25', sales: 8200 },
    { date: 'Apr 30', sales: 8619 },
  ];

  const allOutletsData = [
    { date: 'Apr 1', sales: 3200 },
    { date: 'Apr 5', sales: 3800 },
    { date: 'Apr 10', sales: 4200 },
    { date: 'Apr 15', sales: 5100 },
    { date: 'Apr 20', sales: 6500 },
    { date: 'Apr 25', sales: 7200 },
    { date: 'Apr 30', sales: 7619 },
  ];

  const yourSalesData = [
    { date: 'Apr 1', sales: 2800 },
    { date: 'Apr 5', sales: 3200 },
    { date: 'Apr 10', sales: 3600 },
    { date: 'Apr 15', sales: 4100 },
    { date: 'Apr 20', sales: 5200 },
    { date: 'Apr 25', sales: 5800 },
    { date: 'Apr 30', sales: 6400 },
  ];

  const filters = ['Today', 'This Week', 'This Month'];
  const outlets = ['All Outlets', 'Main Store', 'Branch A', 'Branch B', 'Online Store'];

  return (
    <div className="min-h-screen bg-[#f5f5f3] p-6 ml-64">
      {/* Top Header Section */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Hi, here's what's happening in your stores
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
              onClick={() => setShowOutletDropdown(!showOutletDropdown)}
              className="px-4 py-2 rounded-lg bg-white text-gray-700 hover:bg-gray-100 transition-colors flex items-center gap-2"
            >
              All Outlets
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {showOutletDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg z-10">
                {outlets.map((outlet) => (
                  <button
                    key={outlet}
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100 first:font-semibold"
                  >
                    {outlet}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* First Row - 3 Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {/* Sales Summary Card */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-gray-600 text-sm mb-2">This month your stores have sold</h3>
          <div className="text-3xl font-bold text-gray-800 mb-3">$8619.86</div>
          <p className="text-sm text-green-600">
            That's $1780.24 more than this time last month!
          </p>
        </div>

        {/* All Outlets Chart Card */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-gray-600 text-sm mb-4">All Outlets Performance</h3>
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={allOutletsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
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

        {/* Stats Card */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-gray-600 text-sm mb-4">Performance Metrics</h3>
          <div className="space-y-3">
            <div>
              <div className="text-sm text-gray-600">Average Sale Value</div>
              <div className="text-xl font-semibold text-gray-800">$48.68</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Average Items per Sale</div>
              <div className="text-xl font-semibold text-gray-800">2.8</div>
              <div className="text-xs text-green-600">0.95 items than last month</div>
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
              <Tooltip />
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
              <div className="text-sm text-gray-600 mb-1">Your Sales Targets</div>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-semibold text-gray-800">$800.80</span>
                <a href="#" className="text-sm text-blue-600 hover:underline">Set a sales target</a>
              </div>
            </div>
            
            <div>
              <div className="text-sm text-gray-600 mb-1">Average Sales Targets</div>
              <div className="text-xl font-semibold text-gray-800">$61.34</div>
              <div className="text-xs text-red-600">$20.95 less than last month</div>
            </div>
            
            <div>
              <div className="text-sm text-gray-600 mb-1">Average Items per Sale</div>
              <div className="text-xl font-semibold text-gray-800">8</div>
              <div className="text-xs text-green-600">0.08 more than last month</div>
            </div>
          </div>
        </div>

        {/* Right Column - 2 Stacked Cards */}
        <div className="space-y-6">
          {/* Transfer Card */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-3">You have 1 transfer waiting to be received</p>
              
              <div className="border rounded-lg p-3 mb-4">
                <div className="font-medium text-gray-800">Beats Studio Pro</div>
                <div className="text-sm text-gray-600">20 pcs</div>
                <div className="text-xs text-gray-500 mt-1">Texas warehouse → IT Dept.</div>
              </div>
            </div>
            
            <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
              View Transfer
            </button>
          </div>

          {/* Purchase Orders Card */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-3">You have 6 dispatched orders waiting to be received</p>
              
              {/* Product thumbnails */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div key={item} className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                ))}
              </div>
            </div>
            
            <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
              View Dispatched Orders
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
