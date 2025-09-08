import React, { useState, useEffect } from 'react';
import { Scale, FileText, Clock, CheckCircle, Eye, Download } from 'lucide-react';

const LawyerDashboard = () => {
  const [user, setUser] = useState(null);
  const [lawyerStats, setLawyerStats] = useState({
    assignedCases: 0,
    reviewsPending: 0,
    evidenceAccessed: 0,
    completedReviews: 0,
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }

    // Dummy stats for now
    setLawyerStats({
      assignedCases: 12,
      reviewsPending: 8,
      evidenceAccessed: 34,
      completedReviews: 26,
    });
  }, []);

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Legal Counsel Dashboard</h1>
          <p className="text-gray-600 mt-2">Review evidence and manage legal proceedings</p>
        </div>

        {/* Lawyer Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-500">
                <Scale className="w-6 h-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Assigned Cases</p>
                <p className="text-2xl font-semibold text-gray-900">{lawyerStats.assignedCases}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-yellow-500">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Reviews Pending</p>
                <p className="text-2xl font-semibold text-gray-900">{lawyerStats.reviewsPending}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-500">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Evidence Accessed</p>
                <p className="text-2xl font-semibold text-gray-900">{lawyerStats.evidenceAccessed}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-purple-500">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed Reviews</p>
                <p className="text-2xl font-semibold text-gray-900">{lawyerStats.completedReviews}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Cases and Evidence */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Cases Requiring Review */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Cases Requiring Review</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {[
                  { id: '2024-001', title: 'Evidence Analysis Required', deadline: 'Due in 2 days', priority: 'High' },
                  { id: '2024-002', title: 'Legal Opinion Needed', deadline: 'Due in 5 days', priority: 'Medium' },
                  { id: '2024-003', title: 'Document Review', deadline: 'Due in 1 week', priority: 'Low' },
                ].map((case_item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                  >
                    <div>
                      <h4 className="font-medium text-gray-900">Case #{case_item.id}</h4>
                      <p className="text-sm text-gray-600">{case_item.title}</p>
                      <p className="text-xs text-gray-500">{case_item.deadline}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                          case_item.priority === 'High'
                            ? 'bg-red-100 text-red-800'
                            : case_item.priority === 'Medium'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {case_item.priority}
                      </span>
                      <button className="p-1 text-orange-600 hover:text-orange-700">
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recently Accessed Evidence */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Recently Accessed Evidence</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {[
                  { type: 'Document', name: 'Forensic Report', case: '2024-001', accessed: '2 hours ago' },
                  { type: 'Image', name: 'Evidence Photos', case: '2024-002', accessed: '1 day ago' },
                  { type: 'Video', name: 'Interrogation Recording', case: '2024-001', accessed: '2 days ago' },
                ].map((evidence, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-gray-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{evidence.name}</p>
                        <p className="text-sm text-gray-500">
                          Case #{evidence.case} • {evidence.accessed}
                        </p>
                      </div>
                    </div>
                    <button className="p-1 text-orange-600 hover:text-orange-700">
                      <Download className="w-4 h-4" />
                    </button>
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

export default LawyerDashboard;
