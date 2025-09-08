import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Shield, 
  Settings, 
  LogOut, 
  ChevronDown,
  Home,
  FileText,
  Briefcase,
  Users,
  Scale,
  Menu,
  X
} from 'lucide-react';

const Header = () => {
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Get user data from localStorage
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (userData && token) {
      try {
        setUser(JSON.parse(userData));
      } catch (error) {
        console.error('Error parsing user data:', error);
        // Clear invalid data
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        navigate('/login');
      }
    } else {
      // Redirect to login if no user data
      navigate('/login');
    }
  }, [navigate]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDropdown && !event.target.closest('.user-menu')) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  const handleLogout = () => {
    try {
      // Clear localStorage
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      
      // Close any open dropdowns
      setShowDropdown(false);
      setShowMobileMenu(false);
      
      // Redirect to login
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      // Force navigation even if there's an error
      navigate('/login');
    }
  };

  const getDashboardRoute = (role) => {
    const dashboardRoutes = {
      'admin': '/admin-dashboard',
      'police': '/police-dashboard',
      'lawyer': '/lawyer-dashboard',
      'judge': '/judge-dashboard',
      'forensic_expert': '/forensic-dashboard'
    };
    return dashboardRoutes[role] || '/dashboard';
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const getRoleDisplayName = (role) => {
    const roleMap = {
      'admin': 'Administrator',
      'police': 'Police Officer',
      'lawyer': 'Legal Counsel',
      'judge': 'Judge',
      'forensic_expert': 'Forensic Expert'
    };
    return roleMap[role] || role?.charAt(0).toUpperCase() + role?.slice(1) || 'User';
  };

  const getDisplayName = (user) => {
    return user?.fullName || user?.name || user?.email?.split('@')[0] || 'User';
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
    <header className="bg-gradient-to-r from-orange-600 via-white to-green-600 shadow-lg border-b-4 border-orange-500 sticky top-0 z-50">
      {/* Top Bar with Government Branding */}
      <div className="bg-orange-700 text-white py-1">
        <div className="max-w-7xl mx-auto px-4 text-sm text-center">
          Government of India | Ministry of Law & Justice | Digital India Initiative
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Section */}
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-orange-600 rounded-full flex items-center justify-center shadow-lg">
              <Scale className="w-8 h-8 text-white" />
            </div>
            
            <div className="flex flex-col">
              <h1 className="text-2xl font-bold text-orange-700 tracking-wider">
                LEGALVAULT
              </h1>
              <span className="text-sm text-gray-600 font-medium hidden sm:block">
                Secure Blockchain Evidence Management System
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            <a 
              href={getDashboardRoute(user.role)} 
              className="flex items-center px-4 py-2 text-gray-700 hover:text-orange-700 hover:bg-orange-50 rounded-md transition-colors duration-200 font-medium"
            >
              <Home className="w-4 h-4 mr-2" />
              Dashboard
            </a>
            
            <a 
              href="/evidence" 
              className="flex items-center px-4 py-2 text-gray-700 hover:text-orange-700 hover:bg-orange-50 rounded-md transition-colors duration-200 font-medium"
            >
              <FileText className="w-4 h-4 mr-2" />
              Evidence
            </a>
            
            {(user.role === 'admin' || user.role === 'police') && (
              <a 
                href="/cases" 
                className="flex items-center px-4 py-2 text-gray-700 hover:text-orange-700 hover:bg-orange-50 rounded-md transition-colors duration-200 font-medium"
              >
                <Briefcase className="w-4 h-4 mr-2" />
                Cases
              </a>
            )}
            
            {user.role === 'admin' && (
              <a 
                href="/users" 
                className="flex items-center px-4 py-2 text-gray-700 hover:text-orange-700 hover:bg-orange-50 rounded-md transition-colors duration-200 font-medium"
              >
                <Users className="w-4 h-4 mr-2" />
                Users
              </a>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="md:hidden p-2 rounded-md text-gray-700 hover:text-orange-700 hover:bg-orange-50"
          >
            {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* User Menu */}
          <div className="relative user-menu hidden md:block">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-orange-50 rounded-lg transition-colors duration-200"
            >
              <div className="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center text-white font-semibold shadow-md">
                {getInitials(getDisplayName(user))}
              </div>
              <div className="hidden lg:block text-left">
                <div className="font-medium text-gray-900 truncate max-w-32">
                  {getDisplayName(user)}
                </div>
                <div className="text-sm text-gray-600">
                  {getRoleDisplayName(user.role)}
                </div>
              </div>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`} />
            </button>

            {/* Desktop Dropdown Menu */}
            {showDropdown && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                {/* User Info Header */}
                <div className="px-6 py-4 bg-gradient-to-r from-orange-50 to-green-50 border-b border-gray-200 rounded-t-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-orange-600 rounded-full flex items-center justify-center text-white font-semibold text-lg shadow-md">
                      {getInitials(getDisplayName(user))}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-900 text-lg truncate">
                        {getDisplayName(user)}
                      </h4>
                      <p className="text-sm text-gray-600 truncate">{user.email}</p>
                      <span className="inline-block mt-1 px-2 py-1 text-xs font-medium text-orange-700 bg-orange-100 rounded-full">
                        {getRoleDisplayName(user.role)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-2">
                  <a 
                    href="/profile" 
                    className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                    onClick={() => setShowDropdown(false)}
                  >
                    <User className="w-5 h-5 mr-3 text-gray-500" />
                    <span className="font-medium">Profile Settings</span>
                  </a>
                  
                  <a 
                    href="/security" 
                    className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                    onClick={() => setShowDropdown(false)}
                  >
                    <Shield className="w-5 h-5 mr-3 text-gray-500" />
                    <span className="font-medium">Security</span>
                  </a>
                  
                  {user.role === 'admin' && (
                    <a 
                      href="/admin/settings" 
                      className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                      onClick={() => setShowDropdown(false)}
                    >
                      <Settings className="w-5 h-5 mr-3 text-gray-500" />
                      <span className="font-medium">System Settings</span>
                    </a>
                  )}
                  
                  <hr className="my-2 border-gray-200" />
                  
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center px-6 py-3 text-red-700 hover:bg-red-50 transition-colors duration-200"
                  >
                    <LogOut className="w-5 h-5 mr-3 text-red-500" />
                    <span className="font-medium">Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {showMobileMenu && (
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
              className="flex items-center px-3 py-2 text-gray-700 hover:text-orange-700 hover:bg-orange-50 rounded-md"
              onClick={() => setShowMobileMenu(false)}
            >
              <Home className="w-4 h-4 mr-2" />
              Dashboard
            </a>
            <a 
              href="/evidence" 
              className="flex items-center px-3 py-2 text-gray-700 hover:text-orange-700 hover:bg-orange-50 rounded-md"
              onClick={() => setShowMobileMenu(false)}
            >
              <FileText className="w-4 h-4 mr-2" />
              Evidence
            </a>
            {(user.role === 'admin' || user.role === 'police') && (
              <a 
                href="/cases" 
                className="flex items-center px-3 py-2 text-gray-700 hover:text-orange-700 hover:bg-orange-50 rounded-md"
                onClick={() => setShowMobileMenu(false)}
              >
                <Briefcase className="w-4 h-4 mr-2" />
                Cases
              </a>
            )}
            {user.role === 'admin' && (
              <a 
                href="/users" 
                className="flex items-center px-3 py-2 text-gray-700 hover:text-orange-700 hover:bg-orange-50 rounded-md"
                onClick={() => setShowMobileMenu(false)}
              >
                <Users className="w-4 h-4 mr-2" />
                Users
              </a>
            )}

            {/* Mobile Menu Items */}
            <hr className="my-2 border-gray-200" />
            <a 
              href="/profile" 
              className="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md"
              onClick={() => setShowMobileMenu(false)}
            >
              <User className="w-4 h-4 mr-2" />
              Profile Settings
            </a>
            <a 
              href="/security" 
              className="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md"
              onClick={() => setShowMobileMenu(false)}
            >
              <Shield className="w-4 h-4 mr-2" />
              Security
            </a>
            {user.role === 'admin' && (
              <a 
                href="/admin/settings" 
                className="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md"
                onClick={() => setShowMobileMenu(false)}
              >
                <Settings className="w-4 h-4 mr-2" />
                System Settings
              </a>
            )}
            <button 
              onClick={handleLogout}
              className="w-full flex items-center px-3 py-2 text-red-700 hover:bg-red-50 rounded-md"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;