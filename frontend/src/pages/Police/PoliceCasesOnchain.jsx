import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, FileText, Loader, Search, Shield } from "lucide-react";

const PoliceCasesOnchain = () => {
  const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
  const IPFS_GATEWAY =
    import.meta.env.VITE_IPFS_GATEWAY || "https://ipfs.io/ipfs";

  const navigate = useNavigate();
  const [cases, setCases] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);
  const [evidence, setEvidence] = useState([]);
  const [isLoadingCases, setIsLoadingCases] = useState(false);
  const [isLoadingEvidence, setIsLoadingEvidence] = useState(false);
  const [error, setError] = useState("");

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const fetchCases = async () => {
    try {
      setIsLoadingCases(true);
      setError("");
      const resp = await fetch(`${API_BASE_URL}/cases/onchain`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.message || "Failed to load cases");
      }
      const data = await resp.json();
      setCases(data.cases || []);
    } catch (err) {
      setError(err.message || "Failed to load cases");
    } finally {
      setIsLoadingCases(false);
    }
  };

  const fetchEvidence = async (caseIdHex) => {
    try {
      setIsLoadingEvidence(true);
      setError("");
      const resp = await fetch(
        `${API_BASE_URL}/evidence/onchain/${caseIdHex}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.message || "Failed to load evidence");
      }
      const data = await resp.json();
      setEvidence(data.evidence || []);
    } catch (err) {
      setError(err.message || "Failed to load evidence");
    } finally {
      setIsLoadingEvidence(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  const handleSelectCase = (c) => {
    setSelectedCase(c);
    setEvidence([]);
    fetchEvidence(c.caseId);
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">On-Chain Cases</h1>
          <p className="text-sm text-gray-600 mt-1">
            View CaseRegistry cases and their EvidenceRegistry entries (wallet
            not required for read-only).
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
          onClick={fetchCases}
          disabled={isLoadingCases}
        >
          {isLoadingCases ? (
            <Loader className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshIcon />
          )}
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-4 flex items-start rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 mt-0.5 mr-2" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white shadow rounded-lg p-4 lg:col-span-1">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-gray-800 font-semibold">
              <Shield className="w-4 h-4" /> Cases
            </div>
          </div>
          {isLoadingCases ? (
            <div className="flex justify-center py-8 text-gray-500">
              <Loader className="w-5 h-5 animate-spin" />
            </div>
          ) : cases.length === 0 ? (
            <p className="text-sm text-gray-500">No cases found.</p>
          ) : (
            <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {cases.map((c, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectCase(c)}
                  className={`w-full text-left border rounded-lg px-3 py-3 hover:border-orange-500 transition ${
                    selectedCase?.caseId === c.caseId
                      ? "border-orange-500 bg-orange-50"
                      : "border-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-semibold text-gray-900">
                      {c.caseNumber || "(no number)"}
                    </div>
                    <span className="text-xs text-gray-500">{c.status}</span>
                  </div>
                  <div className="text-xs text-gray-500 break-all mt-1">
                    {c.caseId}
                  </div>
                  <div className="text-xs text-gray-500">
                    Created by: {c.createdBy}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white shadow rounded-lg p-4 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-gray-800 font-semibold">
              <FileText className="w-4 h-4" /> Case Details
            </div>
          </div>

          {!selectedCase ? (
            <div className="text-sm text-gray-500">
              Select a case to view details and evidence.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="border border-gray-200 rounded-lg p-4">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Case Number:</span>{" "}
                  {selectedCase.caseNumber}
                </p>
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Case ID:</span>{" "}
                  <span className="break-all">{selectedCase.caseId}</span>
                </p>
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Status:</span>{" "}
                  {selectedCase.status}
                </p>
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Registrar:</span>{" "}
                  {selectedCase.createdBy}
                </p>
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Created:</span>{" "}
                  {selectedCase.timestampCreated?.toString?.() ||
                    selectedCase.timestampCreated}
                </p>
              </div>

              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-gray-800">Evidence</div>
                </div>
                {isLoadingEvidence ? (
                  <div className="flex justify-center py-6 text-gray-500">
                    <Loader className="w-5 h-5 animate-spin" />
                  </div>
                ) : evidence.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No evidence found for this case.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {evidence.map((ev, idx) => (
                      <div
                        key={idx}
                        className="border border-gray-200 rounded-lg p-3"
                      >
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <a
                            className="inline-flex items-center gap-2 rounded-md bg-orange-500 px-3 py-1 text-sm font-semibold text-white hover:bg-orange-600"
                            href={`${IPFS_GATEWAY}/${ev.ipfsCID}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View evidence
                          </a>
                          <span className="text-xs text-gray-500 break-all">
                            CID: {ev.ipfsCID}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700">
                          <span className="font-semibold">Type:</span>{" "}
                          {ev.evidenceType}
                        </p>
                        <p className="text-xs text-gray-500">
                          Uploader: {ev.uploader}
                        </p>
                        <p className="text-xs text-gray-500">
                          Timestamp:{" "}
                          {ev.timestamp?.toString?.() || ev.timestamp}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const RefreshIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-4 w-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9M20 20v-5h-.581m-15.357-2a8.003 8.003 0 0015.357 2"
    />
  </svg>
);

export default PoliceCasesOnchain;
