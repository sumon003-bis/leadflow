import React, { useState, useEffect } from "react";
import {
  FolderOpen,
  Search,
  RefreshCw,
  FileSpreadsheet,
  FileText,
  ExternalLink,
  Plus,
  Loader2,
  CheckCircle2,
  PlusCircle,
  X
} from "lucide-react";

interface DriveFile {
  id: string;
  name: string;
  owner: string;
  modifiedTime: string;
  webViewLink: string;
  mimeType: string;
  connected?: boolean;
}

export default function DocsView() {
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "sheets" | "docs">("all");
  
  // Custom Doc simulated creators
  const [isCreatingSim, setIsCreatingSim] = useState(false);
  const [newDocName, setNewDocName] = useState("");
  const [simType, setSimType] = useState<"sheet" | "document">("document");

  const fetchDriveFiles = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/drive/files");
      if (res.ok) {
        const data = await res.json();
        setFiles(data);
      }
    } catch (e) {
      console.error("Failed fetching Drive files:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDriveFiles();
  }, []);

  const handleSimulateCreate = async () => {
    if (!newDocName.trim()) return;
    try {
      const res = await fetch("/api/sheets/create-simulated", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newDocName, type: simType })
      });
      if (res.ok) {
        setNewDocName("");
        setIsCreatingSim(false);
        fetchDriveFiles();
      }
    } catch (e) {
      console.error("Simulation file creation failed:", e);
    }
  };

  const handleConnectFile = (fileId: string) => {
    setFiles(prev =>
      prev.map(f => (f.id === fileId ? { ...f, connected: true } : f))
    );
    // Persist sheets addition state if spreadsheet is connected
    const targetFile = files.find(f => f.id === fileId);
    if (targetFile?.mimeType.includes("spreadsheet")) {
      fetch("/api/sheets/autosync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sheetId: fileId, frequency: "Manual" })
      });
    }
  };

  // Filter lists
  const filteredFiles = files.filter(f => {
    const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase());
    const isSpreadsheet = f.mimeType.includes("spreadsheet");
    const isDocument = f.mimeType.includes("document");

    if (filterType === "sheets") {
      return matchesSearch && isSpreadsheet;
    }
    if (filterType === "docs") {
      return matchesSearch && isDocument;
    }
    return matchesSearch && (isSpreadsheet || isDocument);
  });

  return (
    <div id="drive-browser-viewport" className="p-8 flex flex-col gap-6 max-h-screen overflow-y-auto w-full relative">
      {/* Page Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-[#E7D6C8] shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-[#1E1007] tracking-tight">Google Drive Browser</h1>
          <p className="text-xs text-[#7A6B5F] mt-1">
            Browse only Google Sheets and Google Docs. Integrate files into LeadFlow AI pipelines instantaneously.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchDriveFiles}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-[#E7D6C8] hover:bg-[#FAF6F2] text-[#1E1007] font-semibold text-xs rounded-xl shadow-sm transition-all"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            <span>Sync Live Files</span>
          </button>
          
          <button
            onClick={() => setIsCreatingSim(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#FF6B35] hover:bg-[#FF6B35]/95 text-white font-medium text-xs rounded-xl shadow-sm transition-all"
          >
            <Plus size={13} />
            <span>Simulate Drive File Creation</span>
          </button>
        </div>
      </div>

      {/* Simulated Document Addition Box */}
      {isCreatingSim && (
        <div className="p-5 bg-orange-50 border border-[#E7D6C8] rounded-2xl flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-[#E7D6C8]/40 pb-2">
            <span className="text-xs font-bold text-[#1E1007] uppercase tracking-wide">Generate Simulated File</span>
            <button onClick={() => setIsCreatingSim(false)} className="text-[#7A6B5F] hover:text-red-500">
              <X size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#1E1007]">File Name</label>
              <input
                type="text"
                placeholder="e.g. Q4 Growth Outlook"
                value={newDocName}
                onChange={(e) => setNewDocName(e.target.value)}
                className="px-4 py-2 text-xs bg-white border border-[#E7D6C8] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF6B35]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#1E1007]">Google Drive File Type</label>
              <select
                value={simType}
                onChange={(e) => setSimType(e.target.value as any)}
                className="px-4 py-2 text-xs bg-white border border-[#E7D6C8] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF6B35]"
              >
                <option value="document">Google Document (.gdoc)</option>
                <option value="sheet">Google Spreadsheet (.gsheet)</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 justify-end mt-1">
            <button
              onClick={() => setIsCreatingSim(false)}
              className="px-4 py-2 bg-white border border-[#E7D6C8] hover:bg-[#FAF6F2] rounded-xl text-xs font-semibold text-[#1E1007]"
            >
              Cancel
            </button>
            <button
              onClick={handleSimulateCreate}
              className="px-5 py-2 bg-[#FF6B35] text-white hover:bg-[#FF6B35]/90 rounded-xl text-xs font-medium"
            >
              Simulate Creation
            </button>
          </div>
        </div>
      )}

      {/* Main Files Display Panel */}
      <div className="bg-white rounded-2xl border border-[#E7D6C8] shadow-sm overflow-hidden flex flex-col min-h-[440px]">
        {/* Navigation Filters bar */}
        <div className="p-4 border-b border-[#FAF6F2] flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#FCFAF7]/50">
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-3.5 top-3 text-[#A69588]" />
            <input
              type="text"
              placeholder="Search documents, pitches, sheets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 w-full text-xs bg-white border border-[#E7D6C8] rounded-xl placeholder-[#A69588] text-[#1E1007] focus:outline-none focus:ring-1 focus:ring-[#FF6B35]"
            />
          </div>

          <div className="flex items-center gap-1.5 p-0.5 bg-[#FAF6F2] rounded-xl border border-[#E7D6C8]/40">
            <button
              onClick={() => setFilterType("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterType === "all" ? "bg-white text-[#1E1007] shadow-sm" : "text-[#7A6B5F] hover:text-[#1E1007]"
              }`}
            >
              All Files
            </button>
            <button
              onClick={() => setFilterType("sheets")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterType === "sheets" ? "bg-white text-[#1E1007] shadow-sm" : "text-[#7A6B5F] hover:text-[#1E1007]"
              }`}
            >
              Sheets Only
            </button>
            <button
              onClick={() => setFilterType("docs")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterType === "docs" ? "bg-white text-[#1E1007] shadow-sm" : "text-[#7A6B5F] hover:text-[#1E1007]"
              }`}
            >
              Docs Only
            </button>
          </div>
        </div>

        {/* Browser Grid */}
        <div className="flex-1 overflow-y-auto max-h-[500px]">
          {loading ? (
            <div className="h-64 w-full flex flex-col items-center justify-center gap-2">
              <Loader2 size={24} className="animate-spin text-[#FF6B35]" />
              <span className="text-xs text-[#7A6B5F] font-semibold">Browsing Google Drive folders...</span>
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="h-64 w-full flex flex-col items-center justify-center text-center p-6 bg-white border border-[#faf6f2]">
              <FolderOpen size={40} className="text-[#E7D6C8] mb-3" />
              <span className="text-xs font-semibold text-[#7A6B5F]">No matches in Drive folder</span>
              <p className="text-[11px] text-[#A69588] mt-1 max-w-xs justify-center mx-auto">
                No matching Google Sheets or Google Docs files were detected. Adjust search filters or trigger simulations.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 p-6 gap-4">
              {filteredFiles.map((file) => {
                const isSpreadsheet = file.mimeType.includes("spreadsheet");
                const docConnected = file.connected;

                return (
                  <div
                    key={file.id}
                    className="p-5 rounded-2xl border border-[#E7D6C8] hover:border-[#FF6B35]/40 hover:shadow-md bg-[#FAF6F2]/10 hover:bg-white flex justify-between items-start gap-4 transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-3 bg-[#FAF6F2] rounded-xl text-center shrink-0">
                        {isSpreadsheet ? (
                          <FileSpreadsheet className="text-emerald-600" size={18} />
                        ) : (
                          <FileText className="text-blue-500" size={18} />
                        )}
                      </div>

                      <div className="flex flex-col gap-1 min-w-0">
                        <span className="font-bold text-xs text-[#1E1007] leading-tight truncate max-w-[190px]" title={file.name}>
                          {file.name}
                        </span>
                        <div className="flex flex-col text-[10px] text-[#7A6B5F] gap-0.5 mt-0.5">
                          <span>Owner: <b className="font-semibold">{file.owner || "Me"}</b></span>
                          <span>Modified: {new Date(file.modifiedTime).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 shrink-0">
                      <a
                        href={file.webViewLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 justify-center px-2.5 py-1.5 bg-white border border-[#E7D6C8] hover:bg-orange-50/50 text-[#7A6B5F] hover:text-[#FF6B35] rounded-xl text-[10px] font-bold transition-all"
                      >
                        <span>Open</span>
                        <ExternalLink size={10} />
                      </a>

                      {docConnected ? (
                        <span className="inline-flex items-center gap-1 justify-center px-2.5 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200/50 rounded-xl text-[10px] font-bold">
                          <CheckCircle2 size={10} />
                          <span>Connected</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => handleConnectFile(file.id)}
                          className="inline-flex items-center gap-1 justify-center px-2.5 py-1.5 bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white rounded-xl text-[10px] font-semibold transition-all"
                        >
                          <PlusCircle size={10} />
                          <span>Connect</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
