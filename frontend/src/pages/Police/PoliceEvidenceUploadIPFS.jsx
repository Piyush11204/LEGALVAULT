import React, { useState, useRef } from "react";
import {
  Upload,
  FileText,
  AlertCircle,
  CheckCircle,
  Loader,
  X,
  File,
  Music,
  Video,
  Image,
  FileJson,
} from "lucide-react";

const PoliceEvidenceUploadIPFS = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [uploadedData, setUploadedData] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    file: null,
    caseId: "",
    evidenceType: "digital",
    description: "",
  });

  const SUPPORTED_FORMATS = {
    images: {
      types: ["image/jpeg", "image/png"],
      extensions: ["jpg", "jpeg", "png"],
      label: "Photos",
      icon: Image,
    },
    videos: {
      types: ["video/mp4"],
      extensions: ["mp4"],
      label: "Videos",
      icon: Video,
    },
    documents: {
      types: [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "text/plain",
      ],
      extensions: ["pdf", "doc", "docx", "xls", "xlsx", "txt"],
      label: "Documents (PDF, DOC, DOCX, XLS, XLSX, TXT)",
      icon: FileText,
    },
    audio: {
      types: ["audio/mpeg", "audio/wav"],
      extensions: ["mp3", "wav"],
      label: "Audio",
      icon: Music,
    },
    archives: {
      types: ["application/zip", "application/x-rar-compressed"],
      extensions: ["zip", "rar"],
      label: "Archives",
      icon: File,
    },
  };

  const EVIDENCE_TYPES = [
    { value: "FIR", label: "FIR (First Information Report)" },
    { value: "charge_sheet", label: "Charge Sheet" },
    { value: "photo", label: "Crime Scene Photo" },
    { value: "video", label: "Surveillance Footage" },
    { value: "audio", label: "Audio Recording" },
    { value: "document", label: "Supporting Document" },
    { value: "digital", label: "Other Digital Evidence" },
  ];

  const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

  const getFileIcon = (mimeType) => {
    for (const [, format] of Object.entries(SUPPORTED_FORMATS)) {
      if (format.types.includes(mimeType)) {
        const IconComponent = format.icon;
        return <IconComponent className="w-8 h-8 text-orange-600" />;
      }
    }
    return <File className="w-8 h-8 text-gray-600" />;
  };

  const isValidFileType = (file) => {
    const allAllowedTypes = Object.values(SUPPORTED_FORMATS).flatMap(
      (f) => f.types,
    );
    return allAllowedTypes.includes(file.type);
  };

  const isValidFileSize = (file) => {
    return file.size <= MAX_FILE_SIZE;
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes, k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file) => {
    // Validate file type
    if (!isValidFileType(file)) {
      setErrorMessage(
        "Invalid file type. Please upload: Photos (JPEG, PNG), Videos (MP4), Documents (PDF, DOC, DOCX, etc.), Audio (MP3, WAV), or Archives (ZIP, RAR)",
      );
      setShowError(true);
      setTimeout(() => setShowError(false), 5000);
      return;
    }

    // Validate file size
    if (!isValidFileSize(file)) {
      setErrorMessage(
        `File size exceeds 100MB limit. Your file is ${formatFileSize(file.size)}`,
      );
      setShowError(true);
      setTimeout(() => setShowError(false), 5000);
      return;
    }

    setFormData((prev) => ({
      ...prev,
      file: file,
    }));
    setShowError(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.file) {
      setErrorMessage("Please select a file to upload");
      setShowError(true);
      return;
    }

    if (!formData.caseId.trim()) {
      setErrorMessage("Please enter a case ID");
      setShowError(true);
      return;
    }

    if (!formData.evidenceType.trim()) {
      setErrorMessage("Please select an evidence type");
      setShowError(true);
      return;
    }

    try {
      setIsLoading(true);
      setUploadProgress(0);

      const uploadFormData = new FormData();
      uploadFormData.append("evidence", formData.file);
      uploadFormData.append("caseId", formData.caseId);
      uploadFormData.append("evidenceType", formData.evidenceType);
      uploadFormData.append("description", formData.description);

      const token = localStorage.getItem("token");

      // Create XMLHttpRequest for progress tracking
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          setUploadProgress(Math.round(percentComplete));
        }
      });

      xhr.addEventListener("load", () => {
        if (xhr.status === 201) {
          const response = JSON.parse(xhr.responseText);
          setUploadedData(response);
          setSuccessMessage(
            `Evidence uploaded successfully to IPFS!\nCID: ${response.cid}`,
          );
          setShowSuccess(true);
          setFormData({
            file: null,
            caseId: "",
            evidenceType: "digital",
            description: "",
          });
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
          setUploadProgress(0);
        } else {
          const errorResponse = JSON.parse(xhr.responseText);
          setErrorMessage(
            errorResponse.message || "Upload failed. Please try again.",
          );
          setShowError(true);
        }
        setIsLoading(false);
      });

      xhr.addEventListener("error", () => {
        setErrorMessage("Network error during upload. Please try again.");
        setShowError(true);
        setIsLoading(false);
      });

      // Simulating progress: increase progress rapidly and then gradually
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev < 90) {
            return prev + Math.random() * 30;
          }
          return prev;
        });
      }, 500);

      xhr.open("POST", "/api/evidence/upload/ipfs");
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);
      xhr.send(uploadFormData);

      // Clean up interval
      setTimeout(() => clearInterval(interval), 5000);
    } catch (error) {
      console.error("Upload error:", error);
      setErrorMessage("An error occurred during upload. Please try again.");
      setShowError(true);
      setIsLoading(false);
    }
  };

  const handleClearFile = () => {
    setFormData((prev) => ({
      ...prev,
      file: null,
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Upload Digital Evidence to IPFS
          </h1>
          <p className="text-gray-600 mt-2">
            Securely upload digital evidence (photos, videos, documents, audio,
            FIRs, charge sheets) to decentralized IPFS storage with blockchain
            verification.
          </p>
        </div>

        {/* Alert Messages */}
        {showError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <p className="text-sm text-red-700 mt-1 whitespace-pre-line">
                {errorMessage}
              </p>
            </div>
            <button
              onClick={() => setShowError(false)}
              className="ml-auto text-red-600 hover:text-red-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {showSuccess && uploadedData && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-start">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 mr-3 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-sm font-medium text-green-800">
                  Upload Successful!
                </h3>
                <p className="text-sm text-green-700 mt-1">{successMessage}</p>
                <div className="mt-4 bg-gray-100 p-3 rounded text-xs font-mono text-gray-800 break-all">
                  <strong>IPFS CID:</strong> {uploadedData.cid}
                  <br />
                  <strong>IPFS URL:</strong> {uploadedData.ipfsUrl}
                  <br />
                  <strong>Evidence ID:</strong> {uploadedData.evidenceId}
                  <br />
                  <strong>File Hash:</strong> {uploadedData.hash}
                </div>
              </div>
              <button
                onClick={() => setShowSuccess(false)}
                className="ml-auto text-green-600 hover:text-green-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Main Form */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <form onSubmit={handleUpload} className="space-y-8">
            {/* File Upload Section */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-4">
                Select Evidence File *
              </label>

              {/* Drag and Drop Area */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                  dragActive
                    ? "border-orange-600 bg-orange-50"
                    : "border-gray-300 hover:border-gray-400 bg-gray-50"
                } ${formData.file ? "hidden" : ""}`}
              >
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900">
                  Drag and drop your evidence file here
                </p>
                <p className="text-sm text-gray-600 mt-2">or</p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 inline-block px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                >
                  Browse Files
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileInputChange}
                  className="hidden"
                  accept={Object.values(SUPPORTED_FORMATS)
                    .flatMap((f) => f.types)
                    .join(",")}
                />
                <div className="mt-6 pt-6 border-t border-gray-300">
                  <p className="text-xs text-gray-600 mb-3">
                    <strong>Supported Formats:</strong>
                  </p>
                  <div className="space-y-2">
                    {Object.values(SUPPORTED_FORMATS).map((format, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-center"
                      >
                        <format.icon className="w-4 h-4 text-gray-500 mr-2" />
                        <span className="text-xs text-gray-600">
                          {format.label}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-600 mt-3">
                    <strong>Maximum file size:</strong> 100 MB
                  </p>
                </div>
              </div>

              {/* Selected File Display */}
              {formData.file && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      {getFileIcon(formData.file.type)}
                      <div>
                        <p className="font-medium text-gray-900 break-all">
                          {formData.file.name}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          Size: {formatFileSize(formData.file.size)}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Type: {formData.file.type}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleClearFile}
                      disabled={isLoading}
                      className="text-red-600 hover:text-red-800 disabled:opacity-50"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Upload Progress */}
                  {isLoading && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-gray-700">
                          Uploading to IPFS...
                        </p>
                        <p className="text-sm font-medium text-orange-600">
                          {uploadProgress}%
                        </p>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-orange-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Case ID */}
            <div>
              <label
                htmlFor="caseId"
                className="block text-sm font-medium text-gray-900 mb-2"
              >
                Case ID *
              </label>
              <input
                type="text"
                id="caseId"
                name="caseId"
                value={formData.caseId}
                onChange={handleInputChange}
                placeholder="e.g., CASE-2024-001"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent outline-none"
                disabled={isLoading}
                required
              />
              <p className="text-xs text-gray-600 mt-1">
                Enter the case ID this evidence is associated with
              </p>
            </div>

            {/* Evidence Type */}
            <div>
              <label
                htmlFor="evidenceType"
                className="block text-sm font-medium text-gray-900 mb-2"
              >
                Evidence Type *
              </label>
              <select
                id="evidenceType"
                name="evidenceType"
                value={formData.evidenceType}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent outline-none"
                disabled={isLoading}
                required
              >
                {EVIDENCE_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-600 mt-1">
                Select the type of evidence you are uploading
              </p>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-900 mb-2"
              >
                Description (Optional)
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Add any relevant details about this evidence..."
                rows="4"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent outline-none resize-none"
                disabled={isLoading}
              ></textarea>
              <p className="text-xs text-gray-600 mt-1">
                Provide context or additional information about the evidence
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={isLoading || !formData.file}
                className="flex-1 flex items-center justify-center px-6 py-3 bg-orange-600 text-white font-medium rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? (
                  <>
                    <Loader className="w-5 h-5 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5 mr-2" />
                    Upload Evidence to IPFS
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormData({
                    file: null,
                    caseId: "",
                    evidenceType: "digital",
                    description: "",
                  });
                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }}
                disabled={isLoading}
                className="px-6 py-3 bg-gray-200 text-gray-900 font-medium rounded-lg hover:bg-gray-300 disabled:opacity-50 transition-colors"
              >
                Clear
              </button>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <FileJson className="h-5 w-5 text-blue-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-blue-800">
                    Why IPFS?
                  </h3>
                  <div className="mt-2 text-sm text-blue-700">
                    <ul className="list-disc list-inside space-y-1">
                      <li>Decentralized storage for enhanced security</li>
                      <li>Immutable records with SHA-256 hashing</li>
                      <li>Blockchain verification for tamper detection</li>
                      <li>Full audit trail with timestamp verification</li>
                      <li>Complete regulatory compliance</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* KYC Alert */}
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                KYC Verification Required
              </h3>
              <p className="text-sm text-yellow-700 mt-1">
                Your account must be KYC verified to upload evidence. Please
                ensure your KYC status is verified before attempting uploads.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PoliceEvidenceUploadIPFS;
