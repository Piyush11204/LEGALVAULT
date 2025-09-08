import React, { useState, useEffect } from 'react';
import { 
  Scale, 
  Bell, 
  User, 
  LogOut, 
  ChevronDown, 
  Settings,
  Shield,
  Menu,
  X
} from 'lucide-react';

const Header = () => {
  const [user, setUser] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getDisplayName = (user) => {
    return user?.fullName || user?.name || user?.email?.split('@')[0] || 'User';
  };

  const getRoleDisplayName = (role) => {
    const roleMap = {
      'admin': 'Administrator',
      'police': 'Police Officer',
      'lawyer': 'Legal Counsel',
      'judge': 'Judge',
      'forensic_expert': 'Forensic Expert',
      'user': 'User'
    };
    return roleMap[role] || role;
  };

  const getDashboardRoute = (role) => {
    const routeMap = {
      'admin': '/admin/dashboard',
      'police': '/police/dashboard',
      'lawyer': '/lawyer/dashboard',
      'judge': '/judge/dashboard',
      'forensic_expert': '/forensic/dashboard'
    };
    return routeMap[role] || '/dashboard';
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  // Show loading or redirect if no user
  if (!user) {
    return (
      <header className="bg-gradient-to-r from-orange-600 via-white to-green-600 shadow-lg border-b-4 border-orange-500">
        <div className="bg-orange-700 text-white py-1">
          <div className="max-w-7xl mx-auto px-4 text-sm text-center">
            Government of India | Ministry of Law & Justice | Digital India Initiative
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center h-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-gradient-to-r from-orange-600 via-white to-green-600 shadow-lg border-b-4 border-orange-500">
      {/* Government Banner */}
      <div className="bg-orange-700 text-white py-1">
        <div className="max-w-7xl mx-auto px-4 text-sm text-center">
          Government of India | Ministry of Law & Justice | Digital India Initiative
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Title */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Scale className="w-8 h-8 text-orange-600" />
              <div className="text-xl font-bold text-gray-900">LEGALVAULT</div>
            </div>
            <div className="hidden md:block text-sm text-gray-600">
              Digital Evidence Management System
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {/* Dashboard Link */}
            <a 
              href={getDashboardRoute(user.role)}
              className="text-gray-700 hover:text-orange-600 transition-colors"
            >
              Dashboard
            </a>

            {/* Role-specific links */}
            {user.role === 'admin' && (
              <>
                <a href="/admin/users-management" className="text-gray-700 hover:text-orange-600 transition-colors">
                  Users
                </a>
                <a href="/admin/contact-management" className="text-gray-700 hover:text-orange-600 transition-colors">
                  Messages
                </a>
              </>
            )}

            {(user.role === 'police' || user.role === 'admin') && (
              <a href="/evidence" className="text-gray-700 hover:text-orange-600 transition-colors">
                Evidence
              </a>
            )}

            {(user.role === 'lawyer' || user.role === 'judge') && (
              <a href="/cases" className="text-gray-700 hover:text-orange-600 transition-colors">
                Cases
              </a>
            )}

            {/* Notifications */}
            <button className="relative p-2 text-gray-700 hover:text-orange-600 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
            </button>

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="w-8 h-8 bg-orange-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {getInitials(getDisplayName(user))}
                </div>
                <div className="text-left">
                  <div className="text-sm font-medium text-gray-900">
                    {getDisplayName(user)}
                  </div>
                  <div className="text-xs text-gray-600">
                    {getRoleDisplayName(user.role)}
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </button>

              {/* Dropdown Menu */}
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                  <div className="p-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-orange-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {getInitials(getDisplayName(user))}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 truncate">
                          {getDisplayName(user)}
                        </div>
                        <div className="text-sm text-gray-600 truncate">{user.email}</div>
                        <span className="inline-block mt-1 px-2 py-1 text-xs font-medium text-orange-700 bg-orange-100 rounded-full">
                          {getRoleDisplayName(user.role)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="py-2">
                    <a 
                      href={getDashboardRoute(user.role)}
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <Shield className="w-4 h-4 mr-3" />
                      Dashboard
                    </a>
                    <a 
                      href="/profile"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <User className="w-4 h-4 mr-3" />
                      Profile
                    </a>
                    <a 
                      href="/security"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <Settings className="w-4 h-4 mr-3" />
                      Security
                    </a>
                  </div>
                  
                  <div className="border-t border-gray-200 py-2">
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4 mr-3" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-gray-700 hover:text-orange-600"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200">
            <div className="px-4 py-2 space-y-1">
              {/* Mobile User Info */}
              <div className="flex items-center space-x-3 px-3 py-4 border-b border-gray-200">
                <div className="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {getInitials(getDisplayName(user))}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 truncate">
                    {getDisplayName(user)}
                  </div>
                  <div className="text-sm text-gray-600 truncate">{user.email}</div>
                  <span className="inline-block mt-1 px-2 py-1 text-xs font-medium text-orange-700 bg-orange-100 rounded-full">
                    {getRoleDisplayName(user.role)}
                  </span>
                </div>
              </div>

              {/* Mobile Navigation Links */}
              <a 
                href={getDashboardRoute(user.role)} 
                className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-md"
              >
                Dashboard
              </a>
              
              {user.role === 'admin' && (
                <>
                  <a href="/admin/users-management" className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-md">
                    Users Management
                  </a>
                  <a href="/admin/contact-management" className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-md">
                    Contact Messages
                  </a>
                </>
              )}

              <a href="/profile" className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-md">
                Profile
              </a>
              <a href="/security" className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-md">
                Security
              </a>
              
              <button
                onClick={handleLogout}
                className="block w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 rounded-md"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;