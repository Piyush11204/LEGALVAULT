import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Upload,
  FileText,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Search,
  Download,
  Eye,
  RefreshCw,
  FileWarning,
  Shield,
  TrendingUp
} from 'lucide-react';

const EvidenceVerification = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [verifications, setVerifications] = useState([]);
  const [stats, setStats] = useState(null);
  const [highRiskDocs, setHighRiskDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRisk, setFilterRisk] = useState('');

  // Upload form state
  const [uploadForm, setUploadForm] = useState({
    document: null,
    documentType: 'legal_document',
    caseId: ''
  });

  useEffect(() => {
    if (activeTab === 'dashboard') {
      fetchStats();
      fetchHighRiskDocuments();
    } else if (activeTab === 'history') {
      fetchVerifications();
    }
  }, [activeTab]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/verification/admin/analytics/stats`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHighRiskDocuments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/verification/admin/analytics/high-risk`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setHighRiskDocs(response.data.data?.documents || []);
    } catch (error) {
      console.error('Error fetching high-risk documents:', error);
    }
  };

  const fetchVerifications = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      // This would need a new endpoint to fetch all verifications
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/verification/admin/analytics/detailed`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setVerifications(response.data.data?.allVerifications || []);
    } catch (error) {
      console.error('Error fetching verifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setUploadForm({ ...uploadForm, document: file });
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadForm.document) {
      alert('Please select a document');
      return;
    }

    try {
      setUploadLoading(true);
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('document', uploadForm.document);
      formData.append('documentType', uploadForm.documentType);
      if (uploadForm.caseId) {
        formData.append('caseId', uploadForm.caseId);
      }

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/verification/upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      alert('Document uploaded and verification started!');
      setUploadForm({ document: null, documentType: 'legal_document', caseId: '' });
      
      // Poll for verification status
      pollVerificationStatus(response.data.data.verification._id);
    } catch (error) {
      console.error('Error uploading document:', error);
      alert(error.response?.data?.message || 'Error uploading document');
    } finally {
      setUploadLoading(false);
    }
  };

  const pollVerificationStatus = async (verificationId) => {
    const maxAttempts = 30; // 30 seconds max
    let attempts = 0;

    const checkStatus = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/verification/${verificationId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const verification = response.data.data;
        
        if (verification.verificationStatus === 'completed' || verification.verificationStatus === 'failed') {
          setSelectedDocument(verification);
          setActiveTab('results');
        } else if (attempts < maxAttempts) {
          attempts++;
          setTimeout(checkStatus, 1000);
        } else {
          alert('Verification is taking longer than expected. Check history tab.');
        }
      } catch (error) {
        console.error('Error polling verification status:', error);
      }
    };

    checkStatus();
  };

  const getRiskBadge = (riskLevel) => {
    const colors = {
      LOW: 'bg-green-100 text-green-800',
      MEDIUM: 'bg-yellow-100 text-yellow-800',
      HIGH: 'bg-orange-100 text-orange-800',
      CRITICAL: 'bg-red-100 text-red-800'
    };
    
    const icons = {
      LOW: <CheckCircle className="h-4 w-4" />,
      MEDIUM: <AlertTriangle className="h-4 w-4" />,
      HIGH: <FileWarning className="h-4 w-4" />,
      CRITICAL: <XCircle className="h-4 w-4" />
    };

    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[riskLevel] || colors.MEDIUM}`}>
        {icons[riskLevel]}
        {riskLevel}
      </span>
    );
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'bg-gray-100 text-gray-800',
      in_progress: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      manual_review: 'bg-purple-100 text-purple-800'
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || colors.pending}`}>
        {status.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  const exportReport = async (verificationId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/verification/${verificationId}/export`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        }
      );

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `verification-report-${verificationId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error exporting report:', error);
      alert('Error exporting report');
    }
  };

  const filteredVerifications = verifications.filter(v => {
    const matchesSearch = v.fileName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRisk = filterRisk === '' || v.riskAssessment?.riskLevel === filterRisk;
    return matchesSearch && matchesRisk;
  });

  return (
    <div className="h-full bg-gray-50">
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Shield className="h-8 w-8 text-orange-600" />
            Evidence Verification System
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            AI-powered document authenticity verification using GPT-4 and advanced analysis
          </p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'upload', label: 'Upload Document', icon: Upload },
              { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
              { id: 'history', label: 'Verification History', icon: FileText },
              { id: 'results', label: 'Results', icon: Eye, hidden: !selectedDocument }
            ].map(tab => (
              !tab.hidden && (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="h-5 w-5" />
                  {tab.label}
                </button>
              )
            ))}
          </nav>
        </div>

        {/* Upload Tab */}
        {activeTab === 'upload' && (
          <div className="max-w-3xl mx-auto">
            <div className="bg-white shadow-sm rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Upload Document for Verification</h2>
              
              <form onSubmit={handleUpload} className="space-y-6">
                {/* File Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Document File <span className="text-red-500">*</span>
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-orange-400 transition-colors">
                    <div className="space-y-1 text-center">
                      <FileText className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="flex text-sm text-gray-600">
                        <label className="relative cursor-pointer bg-white rounded-md font-medium text-orange-600 hover:text-orange-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-orange-500">
                          <span>Upload a file</span>
                          <input
                            type="file"
                            className="sr-only"
                            onChange={handleFileChange}
                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">
                        PDF, JPG, PNG, DOC up to 10MB
                      </p>
                      {uploadForm.document && (
                        <p className="text-sm text-green-600 font-medium mt-2">
                          Selected: {uploadForm.document.name}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Document Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Document Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={uploadForm.documentType}
                    onChange={(e) => setUploadForm({ ...uploadForm, documentType: e.target.value })}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm rounded-md"
                  >
                    <option value="legal_document">Legal Document</option>
                    <option value="identity_document">Identity Document (Aadhaar, PAN, etc.)</option>
                    <option value="contract">Contract/Agreement</option>
                    <option value="evidence_photo">Evidence Photo</option>
                    <option value="case_document">Case Document</option>
                    <option value="forensic_report">Forensic Report</option>
                  </select>
                </div>

                {/* Case ID (Optional) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Case ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={uploadForm.caseId}
                    onChange={(e) => setUploadForm({ ...uploadForm, caseId: e.target.value })}
                    placeholder="Link to existing case"
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={uploadLoading || !uploadForm.document}
                  className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploadLoading ? (
                    <>
                      <RefreshCw className="h-5 w-5 animate-spin" />
                      Uploading & Verifying...
                    </>
                  ) : (
                    <>
                      <Upload className="h-5 w-5" />
                      Upload & Verify Document
                    </>
                  )}
                </button>
              </form>

              {/* Info Box */}
              <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="text-sm font-medium text-blue-900 mb-2">Verification Process Includes:</h3>
                <ul className="space-y-1 text-sm text-blue-700">
                  <li>• AI-Generated Text Detection (GPT-4 Analysis)</li>
                  <li>• Document Tampering Detection</li>
                  <li>• Deepfake/Face Manipulation Detection</li>
                  <li>• Signature Authenticity Verification</li>
                  <li>• OCR & Text Extraction (English + Hindi)</li>
                  <li>• Metadata & Digital Forensics Analysis</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {loading ? (
              <div className="text-center py-12">
                <RefreshCw className="h-12 w-12 animate-spin mx-auto text-orange-600" />
                <p className="mt-4 text-gray-600">Loading dashboard...</p>
              </div>
            ) : (
              <>
                {/* Stats Grid */}
                {stats && (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                      title="Total Verifications"
                      value={stats.totalVerifications}
                      icon={FileText}
                      color="blue"
                    />
                    <StatCard
                      title="High Risk"
                      value={stats.highRiskCount}
                      icon={XCircle}
                      color="red"
                    />
                    <StatCard
                      title="Verified Safe"
                      value={stats.lowRiskCount}
                      icon={CheckCircle}
                      color="green"
                    />
                    <StatCard
                      title="Avg Risk Score"
                      value={stats.averageRiskScore?.toFixed(1) + '%'}
                      icon={TrendingUp}
                      color="orange"
                    />
                  </div>
                )}

                {/* High Risk Documents Table */}
                <div className="bg-white shadow-sm rounded-lg overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                      High Risk Documents
                    </h3>
                    <button
                      onClick={fetchHighRiskDocuments}
                      className="text-sm text-orange-600 hover:text-orange-700 flex items-center gap-1"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Refresh
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Document
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Risk Level
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Risk Score
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {highRiskDocs.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                              No high-risk documents found
                            </td>
                          </tr>
                        ) : (
                          highRiskDocs.map(doc => (
                            <tr key={doc._id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {doc.fileName}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                {getRiskBadge(doc.riskAssessment?.riskLevel)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {doc.riskAssessment?.compositeScore?.toFixed(1)}%
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {new Date(doc.createdAt).toLocaleDateString()}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                <button
                                  onClick={() => {
                                    setSelectedDocument(doc);
                                    setActiveTab('results');
                                  }}
                                  className="text-orange-600 hover:text-orange-900"
                                >
                                  <Eye className="h-5 w-5 inline" />
                                </button>
                                <button
                                  onClick={() => exportReport(doc._id)}
                                  className="text-blue-600 hover:text-blue-900"
                                >
                                  <Download className="h-5 w-5 inline" />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {/* Search and Filter */}
            <div className="bg-white p-4 rounded-lg shadow-sm flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by filename..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full border-gray-300 rounded-md shadow-sm focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              <select
                value={filterRisk}
                onChange={(e) => setFilterRisk(e.target.value)}
                className="border-gray-300 rounded-md shadow-sm focus:ring-orange-500 focus:border-orange-500"
              >
                <option value="">All Risk Levels</option>
                <option value="LOW">Low Risk</option>
                <option value="MEDIUM">Medium Risk</option>
                <option value="HIGH">High Risk</option>
                <option value="CRITICAL">Critical Risk</option>
              </select>
              <button
                onClick={fetchVerifications}
                className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </button>
            </div>

            {/* Verifications List */}
            <div className="bg-white shadow-sm rounded-lg overflow-hidden">
              {loading ? (
                <div className="text-center py-12">
                  <RefreshCw className="h-12 w-12 animate-spin mx-auto text-orange-600" />
                </div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Document</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Risk</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredVerifications.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                          No verifications found
                        </td>
                      </tr>
                    ) : (
                      filteredVerifications.map(v => (
                        <tr key={v._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">{v.fileName}</td>
                          <td className="px-6 py-4 text-sm text-gray-500">{v.documentType?.replace('_', ' ')}</td>
                          <td className="px-6 py-4">{getStatusBadge(v.verificationStatus)}</td>
                          <td className="px-6 py-4">{v.riskAssessment ? getRiskBadge(v.riskAssessment.riskLevel) : '-'}</td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {new Date(v.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 space-x-2">
                            <button
                              onClick={() => {
                                setSelectedDocument(v);
                                setActiveTab('results');
                              }}
                              className="text-orange-600 hover:text-orange-900"
                            >
                              <Eye className="h-5 w-5 inline" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* Results Tab */}
        {activeTab === 'results' && selectedDocument && (
          <VerificationResults
            verification={selectedDocument}
            onClose={() => {
              setSelectedDocument(null);
              setActiveTab('history');
            }}
            onExport={() => exportReport(selectedDocument._id)}
          />
        )}
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ title, value, icon: Icon, color }) => {
  const colors = {
    blue: 'bg-blue-100 text-blue-600',
    red: 'bg-red-100 text-red-600',
    green: 'bg-green-100 text-green-600',
    orange: 'bg-orange-100 text-orange-600'
  };

  return (
    <div className="bg-white overflow-hidden shadow-sm rounded-lg">
      <div className="p-5">
        <div className="flex items-center">
          <div className={`flex-shrink-0 rounded-md p-3 ${colors[color]}`}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd className="text-2xl font-semibold text-gray-900">{value}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

// Verification Results Component
const VerificationResults = ({ verification, onClose, onExport }) => {
  const [activeSection, setActiveSection] = useState('overview');

  return (
    <div className="bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Verification Results</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={onExport}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Export Report
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border rounded-lg p-4">
            <p className="text-sm text-gray-600">Document</p>
            <p className="text-lg font-semibold text-gray-900 truncate">{verification.fileName}</p>
          </div>
          <div className="border rounded-lg p-4">
            <p className="text-sm text-gray-600">Risk Level</p>
            <div className="mt-1">
              {verification.riskAssessment && (
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  verification.riskAssessment.riskLevel === 'LOW' ? 'bg-green-100 text-green-800' :
                  verification.riskAssessment.riskLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                  verification.riskAssessment.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {verification.riskAssessment.riskLevel}
                </span>
              )}
            </div>
          </div>
          <div className="border rounded-lg p-4">
            <p className="text-sm text-gray-600">Risk Score</p>
            <p className="text-2xl font-bold text-gray-900">
              {verification.riskAssessment?.compositeScore?.toFixed(1) || 0}%
            </p>
          </div>
        </div>

        {/* Risk Factors */}
        {verification.riskAssessment?.riskFactors && verification.riskAssessment.riskFactors.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-red-900 mb-3 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Risk Factors Detected
            </h3>
            <div className="space-y-2">
              {verification.riskAssessment.riskFactors.map((factor, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                    factor.severity === 'critical' ? 'bg-red-600 text-white' :
                    factor.severity === 'high' ? 'bg-orange-500 text-white' :
                    'bg-yellow-500 text-white'
                  }`}>
                    {factor.severity?.toUpperCase()}
                  </span>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{factor.factor}</p>
                    <p className="text-sm text-gray-600">{factor.description}</p>
                    <p className="text-xs text-gray-500 mt-1">Score: {factor.score?.toFixed(1)}%</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Analysis Details */}
        <div className="border rounded-lg overflow-hidden">
          <div className="bg-gray-50 px-4 py-3 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Analysis Details</h3>
          </div>
          <div className="p-4 space-y-4">
            {/* AI Text Detection */}
            {verification.aiTextDetection && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">AI Text Detection</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">AI Generated:</span>
                    <span className={`ml-2 font-medium ${verification.aiTextDetection.isAiGenerated ? 'text-red-600' : 'text-green-600'}`}>
                      {verification.aiTextDetection.isAiGenerated ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Confidence:</span>
                    <span className="ml-2 font-medium">{(verification.aiTextDetection.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Human Writing Score:</span>
                    <span className="ml-2 font-medium">{(verification.aiTextDetection.humanWritingScore * 100).toFixed(1)}%</span>
                  </div>
                </div>
                {verification.aiTextDetection.detectedPatterns?.length > 0 && (
                  <div className="mt-2">
                    <span className="text-sm text-gray-600">Patterns:</span>
                    <p className="text-sm text-gray-800 mt-1">{verification.aiTextDetection.detectedPatterns.join(', ')}</p>
                  </div>
                )}
              </div>
            )}

            {/* Tampering Detection */}
            {verification.tamperingDetection && (
              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-2">Tampering Detection</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Tampered:</span>
                    <span className={`ml-2 font-medium ${verification.tamperingDetection.isTampered ? 'text-red-600' : 'text-green-600'}`}>
                      {verification.tamperingDetection.isTampered ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Integrity Score:</span>
                    <span className="ml-2 font-medium">{(verification.tamperingDetection.integrityScore * 100).toFixed(1)}%</span>
                  </div>
                </div>
                {verification.tamperingDetection.inconsistencies?.length > 0 && (
                  <div className="mt-2">
                    <span className="text-sm text-gray-600">Inconsistencies:</span>
                    <p className="text-sm text-gray-800 mt-1">{verification.tamperingDetection.inconsistencies.join(', ')}</p>
                  </div>
                )}
              </div>
            )}

            {/* OCR Analysis */}
            {verification.ocrAnalysis && verification.ocrAnalysis.extractedText && (
              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-2">OCR Analysis</h4>
                <div className="grid grid-cols-3 gap-4 text-sm mb-2">
                  <div>
                    <span className="text-gray-600">Language:</span>
                    <span className="ml-2 font-medium">{verification.ocrAnalysis.language}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Text Quality:</span>
                    <span className="ml-2 font-medium capitalize">{verification.ocrAnalysis.textQuality}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Confidence:</span>
                    <span className="ml-2 font-medium">{(verification.ocrAnalysis.confidence * 100).toFixed(1)}%</span>
                  </div>
                </div>
                <div className="bg-gray-50 rounded p-3 mt-2">
                  <p className="text-xs text-gray-500 mb-1">Extracted Text (first 500 chars):</p>
                  <p className="text-sm text-gray-700 font-mono">
                    {verification.ocrAnalysis.extractedText.substring(0, 500)}
                    {verification.ocrAnalysis.extractedText.length > 500 && '...'}
                  </p>
                </div>
              </div>
            )}

            {/* Metadata */}
            {verification.metadataAnalysis && (
              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-2">Metadata Analysis</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {verification.metadataAnalysis.creationDate && (
                    <div>
                      <span className="text-gray-600">Created:</span>
                      <span className="ml-2 font-medium">{new Date(verification.metadataAnalysis.creationDate).toLocaleDateString()}</span>
                    </div>
                  )}
                  {verification.metadataAnalysis.software && (
                    <div>
                      <span className="text-gray-600">Software:</span>
                      <span className="ml-2 font-medium">{verification.metadataAnalysis.software}</span>
                    </div>
                  )}
                </div>
                {verification.metadataAnalysis.suspiciousFlags?.length > 0 && (
                  <div className="mt-2">
                    <span className="text-sm text-red-600 font-medium">Suspicious Flags:</span>
                    <p className="text-sm text-gray-800 mt-1">{verification.metadataAnalysis.suspiciousFlags.join(', ')}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Recommendations */}
        {verification.riskAssessment?.recommendations && verification.riskAssessment.recommendations.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">Recommendations</h3>
            <ul className="space-y-2">
              {verification.riskAssessment.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-blue-800">
                  <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default EvidenceVerification;
