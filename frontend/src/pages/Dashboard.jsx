import React, { useState, useEffect } from 'react';
import { FileText, Users, Briefcase, Shield, TrendingUp, AlertTriangle } from 'lucide-react';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalEvidence: 0,
    activeCases: 0,
    pendingReviews: 0,
    securityAlerts: 0
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
    
    // Fetch dashboard stats
    // TODO: Replace with actual API call
    setStats({
      totalEvidence: 156,
      activeCases: 23,
      pendingReviews: 8,
      securityAlerts: 2
    });
  }, []);

  const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
          {trend && (
            <p className="text-sm text-green-600 flex items-center mt-1">
              <TrendingUp className="w-4 h-4 mr-1" />
              {trend}
            </p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome back, {user?.fullName || user?.email?.split('@')[0]}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Evidence"
            value={stats.totalEvidence}
            icon={FileText}
            color="bg-blue-500"
            trend="+12% from last month"
          />
          <StatCard
            title="Active Cases"
            value={stats.activeCases}
            icon={Briefcase}
            color="bg-green-500"
            trend="+5% from last month"
          />
          <StatCard
            title="Pending Reviews"
            value={stats.pendingReviews}
            icon={Users}
            color="bg-yellow-500"
          />
          <StatCard
            title="Security Alerts"
            value={stats.securityAlerts}
            icon={AlertTriangle}
            color="bg-red-500"
          />
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {[
                  { action: 'Evidence uploaded', case: 'Case #2024-001', time: '2 hours ago' },
                  { action: 'Case assigned', case: 'Case #2024-002', time: '4 hours ago' },
                  { action: 'Review completed', case: 'Case #2024-003', time: '6 hours ago' },
                ].map((item, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.action}</p>
                      <p className="text-sm text-gray-500">{item.case} • {item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">System Status</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {[
                  { service: 'Blockchain Network', status: 'Operational', color: 'green' },
                  { service: 'Evidence Storage', status: 'Operational', color: 'green' },
                  { service: 'Authentication', status: 'Operational', color: 'green' },
                  { service: 'Backup Systems', status: 'Maintenance', color: 'yellow' },
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">{item.service}</span>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      item.color === 'green' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;