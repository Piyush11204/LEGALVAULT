import React, { useState, useEffect } from "react";
import {
  Briefcase,
  FileText,
  Clock,
  AlertCircle,
  Upload,
  Search,
  Plus,
} from "lucide-react";

const PoliceDashboard = () => {
  const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

  const [user, setUser] = useState(null);
  const [policeStats, setPoliceStats] = useState({
    onchainCases: 0,
    onchainEvidence: 0,
    pendingReviews: 0,
    urgentCases: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }

    const token = localStorage.getItem("token");
    const fetchCounts = async () => {
      try {
        setIsLoading(true);
        setError("");

        const casesResp = await fetch(`${API_BASE_URL}/cases/onchain`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!casesResp.ok) {
          const err = await casesResp.json().catch(() => ({}));
          throw new Error(err.message || "Failed to load cases");
        }
        const casesData = await casesResp.json();
        const caseList = casesData.cases || [];

        const evidenceCounts = await Promise.all(
          caseList.map(async (c) => {
            try {
              const evResp = await fetch(
                `${API_BASE_URL}/evidence/onchain/${c.caseId}`,
                { headers: { Authorization: `Bearer ${token}` } },
              );
              if (!evResp.ok) return 0;
              const evData = await evResp
                .json()
                .catch(() => ({ evidence: [] }));
              return (evData.evidence || []).length;
            } catch (err) {
              return 0;
            }
          }),
        );

        const totalEvidence = evidenceCounts.reduce(
          (acc, val) => acc + (Number(val) || 0),
          0,
        );

        setPoliceStats((prev) => ({
          ...prev,
          onchainCases: caseList.length,
          onchainEvidence: totalEvidence,
        }));
      } catch (err) {
        setError(err.message || "Failed to load dashboard stats");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCounts();
  }, []);

  const StatCard = ({ title, value, icon: Icon, color, action }) => (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className={`p-3 rounded-lg ${color}`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-semibold text-gray-900">{value}</p>
          </div>
        </div>
        {action && (
          <button className="text-orange-600 hover:text-orange-700">
            {action}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Police Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Manage cases and evidence collection
          </p>
        </div>

        {error && (
          <div className="mb-4 flex items-start rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <AlertCircle className="w-4 h-4 mt-0.5 mr-2" />
            <span>{error}</span>
          </div>
        )}

        {/* Police Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="On-Chain Cases"
            value={policeStats.onchainCases}
            icon={Briefcase}
            color="bg-blue-500"
            action="View All"
          />
          <StatCard
            title="On-Chain Evidence"
            value={policeStats.onchainEvidence}
            icon={FileText}
            color="bg-green-500"
          />
          <StatCard
            title="Pending Reviews"
            value={policeStats.pendingReviews}
            icon={Clock}
            color="bg-yellow-500"
          />
          <StatCard
            title="Urgent Cases"
            value={policeStats.urgentCases}
            icon={AlertCircle}
            color="bg-red-500"
          />
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  title: "Upload Evidence",
                  description:
                    "Upload digital evidence (photos, videos, documents, audio, FIRs, charge sheets) to IPFS",
                  icon: Upload,
                  href: "/police/upload-evidence-ipfs",
                  color: "bg-orange-600",
                },
                // {
                //   title: "Upload Evidence",
                //   description: "Add new evidence to a case",
                //   icon: Upload,
                //   href: "/evidence/upload",
                //   color: "bg-blue-500",
                // },
                {
                  title: "Create New Case",
                  description: "Prepare and sign on-chain case creation",
                  icon: Plus,
                  href: "/police/create-case",
                  color: "bg-green-500",
                },
                {
                  title: "View Cases",
                  description: "Browse cases and their evidence",
                  icon: Search,
                  href: "/police/cases-onchain",
                  color: "bg-purple-500",
                },
                // {
                //   title: "Search Evidence",
                //   description: "Find existing evidence",
                //   icon: Search,
                //   href: "/evidence/search",
                //   color: "bg-purple-500",
                // },
              ].map((action, index) => (
                <a
                  key={index}
                  href={action.href}
                  className="block p-6 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div
                    className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center mb-4`}
                  >
                    <action.icon className="w-6 h-6 text-white" />
                  </div>
                  <h4 className="font-medium text-gray-900 mb-2">
                    {action.title}
                  </h4>
                  <p className="text-sm text-gray-600">{action.description}</p>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Active Cases */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">
                Active Cases
              </h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {[
                  {
                    id: "2024-001",
                    title: "Theft Investigation",
                    priority: "High",
                    lastUpdate: "2 hours ago",
                  },
                  {
                    id: "2024-002",
                    title: "Fraud Case",
                    priority: "Medium",
                    lastUpdate: "1 day ago",
                  },
                  {
                    id: "2024-003",
                    title: "Assault Case",
                    priority: "High",
                    lastUpdate: "3 days ago",
                  },
                ].map((case_item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                  >
                    <div>
                      <h4 className="font-medium text-gray-900">
                        Case #{case_item.id}
                      </h4>
                      <p className="text-sm text-gray-600">{case_item.title}</p>
                      <p className="text-xs text-gray-500">
                        Updated {case_item.lastUpdate}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                          case_item.priority === "High"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {case_item.priority}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">
                Recent Evidence
              </h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {[
                  {
                    type: "Document",
                    name: "Witness Statement",
                    case: "2024-001",
                    uploaded: "1 hour ago",
                  },
                  {
                    type: "Image",
                    name: "Crime Scene Photo",
                    case: "2024-002",
                    uploaded: "3 hours ago",
                  },
                  {
                    type: "Video",
                    name: "CCTV Footage",
                    case: "2024-001",
                    uploaded: "5 hours ago",
                  },
                ].map((evidence, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {evidence.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        Case #{evidence.case} • {evidence.uploaded}
                      </p>
                    </div>
                    <span className="text-xs text-gray-400">
                      {evidence.type}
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

export default PoliceDashboard;
