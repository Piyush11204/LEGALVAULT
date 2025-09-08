import React, { useState, useEffect } from 'react';
import { Users, Shield, Settings, Database, Activity, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const AdminDashboard = () => {
  const [user, setUser] = useState(null);
  const [adminStats, setAdminStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalCases: 0,
    systemHealth: 0,
    pendingApprovals: 0,
    securityIncidents: 0
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
    
    // TODO: Replace with actual API calls
    setAdminStats({
      totalUsers: 245,
      activeUsers: 180,
      totalCases: 156,
      systemHealth: 98,
      pendingApprovals: 12,
      securityIncidents: 3
    });
  }, []);

  const AdminStatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
          {subtitle && (
            <p className="text-sm text-gray-500">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">
            System administration and monitoring
          </p>
        </div>

        {/* Admin Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <AdminStatCard
            title="Total Users"
            value={adminStats.totalUsers}
            icon={Users}
            color="bg-blue-500"
            subtitle={`${adminStats.activeUsers} active`}
          />
          <AdminStatCard
            title="System Health"
            value={`${adminStats.systemHealth}%`}
            icon={Activity}
            color="bg-green-500"
            subtitle="All systems operational"
          />
          <AdminStatCard
            title="Pending Approvals"
            value={adminStats.pendingApprovals}
            icon={Clock}
            color="bg-yellow-500"
            subtitle="Requires attention"
          />
          <AdminStatCard
            title="Security Incidents"
            value={adminStats.securityIncidents}
            icon={AlertTriangle}
            color="bg-red-500"
            subtitle="Last 30 days"
          />
          <AdminStatCard
            title="Total Cases"
            value={adminStats.totalCases}
            icon={Database}
            color="bg-purple-500"
            subtitle="All time"
          />
          <AdminStatCard
            title="Blockchain Status"
            value="Active"
            icon={Shield}
            color="bg-indigo-500"
            subtitle="Network healthy"
          />
        </div>

        {/* Admin Actions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Recent Admin Actions</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {[
                  { action: 'User account approved', user: 'john.doe@police.gov.in', time: '1 hour ago', status: 'success' },
                  { action: 'System backup completed', user: 'System', time: '3 hours ago', status: 'success' },
                  { action: 'Security scan initiated', user: 'Admin', time: '5 hours ago', status: 'pending' },
                  { action: 'New role assigned', user: 'jane.smith@court.gov.in', time: '1 day ago', status: 'success' },
                ].map((item, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${
                      item.status === 'success' ? 'bg-green-500' : 
                      item.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
                    }`}></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.action}</p>
                      <p className="text-sm text-gray-500">{item.user} • {item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">System Monitoring</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {[
                  { metric: 'Database Performance', value: '95%', status: 'good' },
                  { metric: 'API Response Time', value: '120ms', status: 'good' },
                  { metric: 'Storage Usage', value: '67%', status: 'warning' },
                  { metric: 'Network Latency', value: '45ms', status: 'good' },
                  { metric: 'Error Rate', value: '0.1%', status: 'good' },
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">{item.metric}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">{item.value}</span>
                      {item.status === 'good' ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-yellow-500" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { title: 'Manage Users', description: 'Add, edit, or remove user accounts', icon: Users, href: '/users' },
                { title: 'System Settings', description: 'Configure system parameters', icon: Settings, href: '/admin/settings' },
                { title: 'Security Audit', description: 'Review security logs and alerts', icon: Shield, href: '/admin/security' },
                { title: 'Backup Management', description: 'Manage system backups', icon: Database, href: '/admin/backup' },
              ].map((action, index) => (
                <a
                  key={index}
                  href={action.href}
                  className="block p-4 border border-gray-200 rounded-lg hover:bg-orange-50 hover:border-orange-300 transition-colors"
                >
                  <action.icon className="w-8 h-8 text-orange-600 mb-3" />
                  <h4 className="font-medium text-gray-900 mb-1">{action.title}</h4>
                  <p className="text-sm text-gray-600">{action.description}</p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;