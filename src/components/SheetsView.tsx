import React, { useState, useEffect } from "react";
import {
  FileSpreadsheet,
  Search,
  RefreshCw,
  Eye,
  Sliders,
  Play,
  Clock,
  ArrowUpDown,
  ExternalLink,
  ChevronRight,
  Database,
  CheckCircle2,
  AlertTriangle,
  X,
  Plus,
  Loader2,
  Sparkles,
  Users,
  Calendar,
  Send,
  SlidersHorizontal
} from "lucide-react";

interface Sheet {
  id: string;
  name: string;
  owner: string;
  modifiedTime: string;
  rowsCount: number;
  tabsCount: number;
  status: string;
  autoSync: string;
  lastSyncedAt: string | null;
  webViewLink: string;
}

interface ColumnMapping {
  name: string;
  company: string;
  email: string;
  website: string;
  industry: string;
  notes: string;
}

interface SheetsViewProps {
  leads: any[];
  campaigns: any[];
  onImportLeads: (spreadsheetId: string, sheetName: string) => Promise<any>;
}

export default function SheetsView({ leads, campaigns, onImportLeads }: SheetsViewProps) {
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "modified">("modified");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  
  // Custom Create Simulation State
  const [isCreatingSim, setIsCreatingSim] = useState(false);
  const [newSheetName, setNewSheetName] = useState("");
  
  // Custom Connect / Pasted Sheet States
  const [connectUrlOrId, setConnectUrlOrId] = useState("");
  const [connectName, setConnectName] = useState("");
  const [isConnectingLive, setIsConnectingLive] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);
  
  // Preview and Column Mapping Panel State
  const [previewSheet, setPreviewSheet] = useState<Sheet | null>(null);
  const [previewData, setPreviewData] = useState<{ headers: string[]; firstRows: string[][] } | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [columnMapping, setColumnMapping] = useState<ColumnMapping>({
    name: "",
    company: "",
    email: "",
    website: "",
    industry: "",
    notes: ""
  });
  
  // Import States
  const [autoAnalyze, setAutoAnalyze] = useState(true);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{
    importedCount: number;
    duplicateCount: number;
    failedCount: number;
  } | null>(null);

  // Load sheets on mount
  const fetchSheets = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/sheets");
      if (res.ok) {
        const data = await res.json();
        setSheets(data);
      }
    } catch (e) {
      console.error("Failed fetching sheets:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSheets();
  }, []);

  // Set intelligent defaults for column mapping when preview headers are available
  useEffect(() => {
    if (previewData && previewData.headers.length > 0) {
      const hdrs = previewData.headers;
      
      const findBestMatch = (aliases: string[]): string => {
        for (const alias of aliases) {
          const match = hdrs.find(h => h.toLowerCase().includes(alias.toLowerCase()));
          if (match) return match;
        }
        return hdrs[0] || "";
      };

      setColumnMapping({
        name: findBestMatch(["client name", "full name", "contact name", "name"]),
        company: findBestMatch(["business name", "company", "corporate", "brand", "contractor"]),
        email: findBestMatch(["contact email", "email address", "direct email", "email", "mail"]),
        website: findBestMatch(["website url", "web address", "store domain", "website", "domain"]),
        industry: findBestMatch(["sector", "industry", "category", "business category"]),
        notes: findBestMatch(["notes", "description", "requirements", "profile synopsis", "brief"])
      });
    }
  }, [previewData]);

  // Open preview side panel
  const handleOpenPreviewValue = async (sheet: Sheet) => {
    setPreviewSheet(sheet);
    setPreviewLoading(true);
    setPreviewData(null);
    setImportResult(null);
    
    try {
      const res = await fetch(`/api/sheets/${sheet.id}/preview`);
      if (res.ok) {
        const data = await res.json();
        setPreviewData({
          headers: data.headers || [],
          firstRows: data.firstRows || []
        });
      }
    } catch (e) {
      console.error("Preview fetching error:", e);
    } finally {
      setPreviewLoading(false);
    }
  };

  // Process Custom Mapping Lead Import
  const handleExecuteImport = async () => {
    if (!previewSheet) return;
    setImporting(true);
    setImportResult(null);

    try {
      const response = await fetch("/api/sheets/import-custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sheetId: previewSheet.id,
          sheetName: "Sheet1",
          mapping: columnMapping,
          autoAnalyze
        })
      });

      if (response.ok) {
        const data = await response.json();
        setImportResult({
          importedCount: data.importedCount,
          duplicateCount: data.duplicateCount,
          failedCount: data.failedCount
        });
        
        // Refresh local sheets list and update leads counts
        fetchSheets();
        window.dispatchEvent(new Event("crm_data_sync"));
      } else {
        alert("Failed to complete leads spreadsheet import.");
      }
    } catch (err: any) {
      alert("Error executing leads import: " + err.message);
    } finally {
      setImporting(false);
    }
  };

  // Toggle Auto Sync frequency options instantly
  const handleUpdateAutoSync = async (sheetId: string, frequency: string) => {
    try {
      const res = await fetch("/api/sheets/autosync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sheetId, frequency })
      });
      if (res.ok) {
        setSheets(prev =>
          prev.map(s => (s.id === sheetId ? { ...s, autoSync: frequency, status: frequency !== "Manual" ? "Connected" : s.status } : s))
        );
      }
    } catch (e) {
      console.error("Sync config error:", e);
    }
  };

  // Trigger spreadsheet simulated creations
  const handleCreateSimulatedSheet = async () => {
    if (!newSheetName.trim()) return;
    try {
      const res = await fetch("/api/sheets/create-simulated", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newSheetName, type: "spreadsheet" })
      });
      if (res.ok) {
        setNewSheetName("");
        setIsCreatingSim(false);
        fetchSheets();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Connect custom or live Google Spreadsheet URL/ID
  const handleConnectSpreadsheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectUrlOrId.trim()) return;
    setIsConnectingLive(true);
    setConnectError(null);
    try {
      const res = await fetch("/api/sheets/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          urlOrId: connectUrlOrId,
          name: connectName
        })
      });
      if (res.ok) {
        const data = await res.json();
        alert(data.message || "Google Sheet successfully linked!");
        setConnectUrlOrId("");
        setConnectName("");
        setIsCreatingSim(false);
        fetchSheets();
      } else {
        const data = await res.json();
        setConnectError(data.error || "Connection failed.");
      }
    } catch (err: any) {
      setConnectError(err.message || "An unexpected error occurred.");
    } finally {
      setIsConnectingLive(false);
    }
  };

  // Force automatic synchronisation scan
  const handleForceManualSyncSimulation = async () => {
    try {
      const res = await fetch("/api/sheets/manual-sync-trigger", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        alert(data.message || "Spreadsheet sync processed successfully.");
        fetchSheets();
        window.dispatchEvent(new Event("crm_data_sync"));
      }
    } catch (e) {
      alert("Failed triggering scheduled sync check.");
    }
  };

  // Sort and Filter lists
  const filteredSheets = sheets
    .filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === "name") {
        comparison = a.name.localeCompare(b.name);
      } else {
        comparison = new Date(a.modifiedTime).getTime() - new Date(b.modifiedTime).getTime();
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

  const toggleSort = (field: "name" | "modified") => {
    if (sortBy === field) {
      setSortOrder(prev => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  // Calculate top widgets variables
  const totalConnected = sheets.filter(s => s.status === "Connected").length;
  const googleLeads = leads.filter(l => l.google_sheet_id);
  const totalLeadsImported = googleLeads.length;
  
  const lastSyncSheet = sheets.find(s => s.lastSyncedAt);
  const lastSyncDisplay = lastSyncSheet && lastSyncSheet.lastSyncedAt 
    ? new Date(lastSyncSheet.lastSyncedAt).toLocaleString() 
    : "Not synchronized yet";

  const newLeadsToday = leads.filter(l => {
    if (!l.created_at) return false;
    const cDate = new Date(l.created_at);
    const today = new Date();
    return cDate.getDate() === today.getDate() && cDate.getMonth() === today.getMonth();
  }).length;

  const campaignsCreatedCount = leads.filter(l => l.emails && l.emails.email1).length;

  return (
    <div id="sheets-viewport" className="p-8 flex flex-col gap-6 max-h-screen overflow-y-auto w-full relative">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-[#E7D6C8] shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-[#1E1007] tracking-tight">Google Sheets Connection Hub</h1>
          <p className="text-xs text-[#7A6B5F] mt-1">
            Map spreadsheet columns dynamically onto the CRM lead database, toggle automatic synchronization frequencies, and preview raw layouts.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchSheets}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-[#E7D6C8] hover:bg-[#FAF6F2] text-[#1E1007] font-semibold text-xs rounded-xl shadow-sm transition-all"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            <span>Refresh Workspace</span>
          </button>
          
          <button
            onClick={handleForceManualSyncSimulation}
            className="flex items-center gap-2 px-4 py-2 bg-orange-50 border border-[#FF6B35]/30 text-[#FF6B35] hover:bg-orange-100/70 font-semibold text-xs rounded-xl shadow-sm transition-all"
          >
            <Clock size={13} />
            <span>Simulate Scheduled Sync</span>
          </button>

          <button
            onClick={() => setIsCreatingSim(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#FF6B35] hover:bg-[#FF6B35]/95 text-white font-semibold text-xs rounded-xl shadow-sm transition-all"
          >
            <Plus size={14} />
            <span>Connect Google Sheet</span>
          </button>
        </div>
      </div>

      {/* Database Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E7D6C8] hover:shadow-md transition-all flex flex-col gap-2">
          <div className="w-8 h-8 rounded-lg bg-orange-50 text-[#FF6B35] flex items-center justify-center">
            <FileSpreadsheet size={16} />
          </div>
          <span className="text-[10px] uppercase font-semibold text-[#7A6B5F] tracking-wide">Connected Sheets</span>
          <span className="text-2xl font-semibold text-[#1E1007] font-sans">{totalConnected}</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E7D6C8] hover:shadow-md transition-all flex flex-col gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users size={16} />
          </div>
          <span className="text-[10px] uppercase font-semibold text-[#7A6B5F] tracking-wide">Leads Imported</span>
          <span className="text-2xl font-semibold text-[#1E1007] font-sans">{totalLeadsImported}</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E7D6C8] hover:shadow-md transition-all flex flex-col gap-2 md:col-span-1">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 size={16} />
          </div>
          <span className="text-[10px] uppercase font-semibold text-[#7A6B5F] tracking-wide">New Leads Today</span>
          <span className="text-2xl font-semibold text-[#1E1007] font-sans">{newLeadsToday}</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E7D6C8] hover:shadow-md transition-all flex flex-col gap-2">
          <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
            <Sparkles size={16} />
          </div>
          <span className="text-[10px] uppercase font-semibold text-[#7A6B5F] tracking-wide">AI Copy Created</span>
          <span className="text-2xl font-semibold text-[#1E1007] font-sans">{campaignsCreatedCount}</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E7D6C8] hover:shadow-md transition-all flex flex-col justify-between gap-1 md:col-span-1">
          <div className="flex flex-col gap-1">
            <span className="text-[9px] uppercase font-bold text-[#FF6B35]">Last Pipeline Sync</span>
            <span className="text-xs font-semibold text-[#1E1007] leading-tight line-clamp-1">{lastSyncDisplay}</span>
          </div>
          <span className="text-[9px] text-[#7A6B5F]">Auto detection active</span>
        </div>
      </div>

      {/* Connector and Simulator Addition Form Expandable Container */}
      {isCreatingSim && (
        <div id="sheet-connect-panel" className="bg-white border border-[#E7D6C8] rounded-2xl shadow-md p-6 flex flex-col gap-6 animate-fadeIn">
          <div className="flex justify-between items-center border-b border-[#FAF6F2] pb-3">
            <h3 className="text-sm font-bold text-[#1E1007] flex items-center gap-2">
              <FileSpreadsheet size={16} className="text-[#FF6B35]" /> Connect or Generate Google Sheets
            </h3>
            <button 
              onClick={() => {
                setIsCreatingSim(false);
                setConnectError(null);
              }}
              className="p-1 hover:bg-neutral-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={15} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 divide-y md:divide-y-0 md:divide-x divide-[#FAF6F2]">
            {/* Live Link Connector */}
            <form onSubmit={handleConnectSpreadsheet} className="flex flex-col gap-4 pr-0 md:pr-6">
              <div>
                <span className="text-xs font-bold text-[#1E1007] block">Option 1: Link Live Google Spreadsheet</span>
                <span className="text-[10px] text-[#7A6B5F] block mt-0.5">Paste any Google Sheet web URL to read list cells dynamically</span>
              </div>

              {connectError && (
                <div className="p-3 bg-red-50 border border-red-100 text-[11px] text-red-600 rounded-xl">
                  {connectError}
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B5F]">Spreadsheet Link or ID</label>
                <input
                  type="text"
                  required
                  placeholder="https://docs.google.com/spreadsheets/d/.../edit"
                  value={connectUrlOrId}
                  onChange={(e) => setConnectUrlOrId(e.target.value)}
                  className="px-4 py-2.5 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF6B35] placeholder-gray-400"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B5F]">Custom Workspace Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Q2 Real Estate Outreach"
                  value={connectName}
                  onChange={(e) => setConnectName(e.target.value)}
                  className="px-4 py-2.5 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF6B35] placeholder-gray-400"
                />
              </div>

              <button
                type="submit"
                disabled={isConnectingLive || !connectUrlOrId.trim()}
                className="w-full mt-2 py-2.5 bg-[#FF6B35] text-white hover:bg-[#FF6B35]/90 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow disabled:opacity-50"
              >
                {isConnectingLive ? <Loader2 size={13} className="animate-spin text-white" /> : <Plus size={13} />}
                <span>{isConnectingLive ? "Connecting CRM Pipe..." : "Link Custom Google Sheet"}</span>
              </button>
            </form>

            {/* Simulated Sheet Addition */}
            <div className="flex flex-col gap-4 pt-6 md:pt-0 pl-0 md:pl-6 justify-between">
              <div>
                <span className="text-xs font-bold text-[#1E1007] block">Option 2: Generate Simulated Sandbox Sheet</span>
                <span className="text-[10px] text-[#7A6B5F] block mt-0.5">Instantly add a functional mockup spreadsheet for easy previewing</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B5F]">Mockup Sheet Name</label>
                <input
                  type="text"
                  placeholder="e.g. Retail Investors NYC.gsheet"
                  value={newSheetName}
                  onChange={(e) => setNewSheetName(e.target.value)}
                  className="px-4 py-2.5 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF6B35] placeholder-gray-400"
                />
              </div>

              <div className="flex gap-2 mt-4 self-end w-full">
                <button
                  type="button"
                  disabled={!newSheetName.trim()}
                  onClick={handleCreateSimulatedSheet}
                  className="w-full py-2.5 bg-neutral-950 text-white hover:bg-neutral-800 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow disabled:opacity-50"
                >
                  <Sparkles size={13} />
                  <span>Generate Sandbox Sheet</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Table Interface */}
      <div className="bg-white rounded-2xl border border-[#E7D6C8] shadow-sm overflow-hidden flex flex-col min-h-[480px]">
        {/* Table Filter Actions Bar */}
        <div className="p-4 border-b border-[#FAF6F2] flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#FCFAF7]/50">
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-3.5 top-3 text-[#A69588]" />
            <input
              type="text"
              placeholder="Search spreadsheets by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 w-full text-xs bg-white border border-[#E7D6C8] rounded-xl placeholder-[#A69588] text-[#1E1007] focus:outline-none focus:ring-1 focus:ring-[#FF6B35]"
            />
          </div>

          <div className="flex items-center gap-2 self-end">
            <button
              onClick={() => toggleSort("name")}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#7A6B5F] hover:text-[#1E1007] transition-all"
            >
              <ArrowUpDown size={12} />
              <span>Sort by Sheet Name</span>
            </button>
            <button
              onClick={() => toggleSort("modified")}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#7A6B5F] hover:text-[#1E1007] transition-all"
            >
              <Calendar size={12} />
              <span>Sort by Modified</span>
            </button>
          </div>
        </div>

        {/* Spreadsheets List Table */}
        <div className="flex-1 overflow-x-auto">
          {loading ? (
            <div className="h-64 w-full flex flex-col items-center justify-center gap-2">
              <Loader2 size={24} className="animate-spin text-[#FF6B35]" />
              <span className="text-xs text-[#7A6B5F] font-semibold">Scanning connected drive space...</span>
            </div>
          ) : filteredSheets.length === 0 ? (
            <div className="h-64 w-full flex flex-col items-center justify-center text-center p-6">
              <FileSpreadsheet size={40} className="text-[#E7D6C8] mb-3" />
              <span className="text-xs font-semibold text-[#7A6B5F]">No Google Sheets found</span>
              <p className="text-[11px] text-[#A69588] mt-1 max-w-xs justify-center mx-auto">
                No spreadsheets were detected in the currently connected Google account or local index directory.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#FAF6F2] text-[10px] uppercase font-bold text-[#7A6B5F] tracking-wider bg-white">
                  <th className="py-3 px-6 h-10">Sheet Name</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4">Last Modified</th>
                  <th className="py-3 px-4">Rows</th>
                  <th className="py-3 px-4">Tabs</th>
                  <th className="py-3 px-4">Synchronization</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSheets.map((sheet) => {
                  const isConnected = sheet.status === "Connected";
                  return (
                    <tr
                      key={sheet.id}
                      className="border-b border-[#FAF6F2] hover:bg-[#FAF6F2]/30 text-xs text-[#1E1007] transition-colors"
                    >
                      <td className="py-3.5 px-6 font-semibold flex items-center gap-2">
                        <FileSpreadsheet size={15} className="text-emerald-600 shrink-0" />
                        <span className="truncate max-w-[180px]">{sheet.name}</span>
                        {sheet.lastSyncedAt && (
                          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shrink-0" title="Auto synced active" />
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#7A6B5F] font-medium">{sheet.owner}</td>
                      <td className="py-3.5 px-4 text-[#A69588]">
                        {new Date(sheet.modifiedTime).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-medium text-[#7A6B5F]">{sheet.rowsCount}</td>
                      <td className="py-3.5 px-4 font-mono text-[#A69588]">{sheet.tabsCount}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <select
                            value={sheet.autoSync || "Manual"}
                            onChange={(e) => handleUpdateAutoSync(sheet.id, e.target.value)}
                            className="bg-white border border-[#E7D6C8] text-[#5C4D43] py-1 px-2 rounded-md font-medium text-[11px] focus:outline-none focus:ring-1 focus:ring-[#FF6B35]"
                          >
                            <option value="Manual">Manual Sync</option>
                            <option value="Hourly">Every Hour</option>
                            <option value="Every 6 Hours">Every 6 hrs</option>
                            <option value="Daily">Daily Sync</option>
                          </select>
                        </div>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <div className="flex items-center justify-end gap-2.5">
                          <a
                            href={sheet.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 bg-white border border-[#E7D6C8] hover:bg-[#FAF6F2] text-[#7A6B5F] hover:text-[#1E1007] rounded-lg transition-colors"
                            title="Open spreadsheet in Google Sheets"
                          >
                            <ExternalLink size={13} />
                          </a>

                          <button
                            onClick={() => handleOpenPreviewValue(sheet)}
                            className="flex items-center gap-1 font-semibold text-xs px-2.5 py-1.5 bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white rounded-xl transition-all shadow-sm"
                          >
                            <SlidersHorizontal size={11} />
                            <span>Map & Import</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Side preview panel with mapping logic */}
      {previewSheet && (
        <div className="fixed inset-y-0 right-0 w-[560px] bg-white border-l border-[#E7D6C8] shadow-2xl z-40 flex flex-col justify-between">
          <div className="p-6 border-b border-[#FAF6F2] flex items-center justify-between bg-[#FCFAF7]/60">
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="text-emerald-600" size={20} />
              <div>
                <h3 className="font-bold text-sm text-[#1E1007] truncate max-w-[340px]">{previewSheet.name}</h3>
                <span className="text-[10px] text-[#7A6B5F]">Sheet Column Mapper Panel</span>
              </div>
            </div>
            <button
              onClick={() => {
                setPreviewSheet(null);
                setPreviewData(null);
                setImportResult(null);
              }}
              className="p-1 border border-[#E7D6C8] hover:bg-orange-50/50 hover:text-red-500 rounded-lg text-[#7A6B5F] transition-colors"
            >
              <X size={15} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
            {previewLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center py-20 gap-3">
                <Loader2 size={24} className="animate-spin text-[#FF6B35]" />
                <span className="text-xs text-[#7A6B5F] font-semibold">Reading spreadsheet columns...</span>
              </div>
            ) : importResult ? (
              <div className="p-6 bg-green-50 border border-green-200 rounded-2xl flex flex-col gap-4 text-center">
                <CheckCircle2 size={36} className="text-green-600 mx-auto" />
                <div>
                  <h4 className="font-bold text-sm text-green-900">Leads Imported Successfully!</h4>
                  <p className="text-xs text-green-700/80 mt-1">Processed the mapped column headers against CRM.</p>
                </div>
                
                <div className="grid grid-cols-3 gap-3 my-2">
                  <div className="bg-white p-3 rounded-xl border border-green-200">
                    <span className="text-xs font-bold text-green-900 block">{importResult.importedCount}</span>
                    <span className="text-[9px] text-green-700 font-semibold uppercase tracking-wider block mt-0.5">Imported</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-green-200">
                    <span className="text-xs font-bold text-orange-700 block">{importResult.duplicateCount}</span>
                    <span className="text-[9px] text-orange-600 font-semibold uppercase tracking-wider block mt-0.5">Duplicates</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-green-200">
                    <span className="text-xs font-bold text-rose-700 block">{importResult.failedCount}</span>
                    <span className="text-[9px] text-rose-500 font-semibold uppercase tracking-wider block mt-0.5">Failed</span>
                  </div>
                </div>

                <p className="text-xs text-green-800 leading-relaxed max-w-xs mx-auto">
                  Outreach messages and AI analyses are now prepared in memory. Head over to <b>AI Outreach Maker</b> list or <b>Leads</b> to trigger automated loops!
                </p>

                <button
                  onClick={() => {
                    setPreviewSheet(null);
                    setPreviewData(null);
                    setImportResult(null);
                  }}
                  className="mt-2 w-full py-2 bg-green-700 hover:bg-green-800 text-white rounded-xl text-xs font-medium transition-all shadow-sm"
                >
                  Close panel
                </button>
              </div>
            ) : (
              <>
                {/* Column Selection Mapping Section */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-1">
                    <Sliders className="text-[#FF6B35]" size={14} />
                    <span className="text-xs font-bold text-[#1E1007] uppercase tracking-wide">Dynamic Column Mapping</span>
                  </div>
                  <p className="text-[11px] text-[#7A6B5F]">
                    Match your spreadsheet headers with our CRM core database fields. Intelligent default connections are automatically suggested!
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 bg-[#FCFAF7] p-4 rounded-xl border border-[#E7D6C8]/40 mt-1">
                    {Object.keys(columnMapping).map((field) => {
                      const typedField = field as keyof ColumnMapping;
                      return (
                        <div key={field} className="flex flex-col gap-1">
                          <span className="text-[10px] font-bold uppercase text-[#7A6B5F] capitalize">
                            CRM field: <span className="text-[#1E1007]">{field}</span>*
                          </span>
                          <select
                            value={columnMapping[typedField] || ""}
                            onChange={(e) => setColumnMapping(prev => ({ ...prev, [typedField]: e.target.value }))}
                            className="w-full text-xs bg-white border border-[#E7D6C8] py-1.5 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#FF6B35]"
                          >
                            <option value="">-- Ignore Column --</option>
                            {previewData?.headers.map((h) => (
                              <option key={h} value={h}>
                                {h}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Automation Toggles */}
                <div className="bg-orange-50/50 p-4 rounded-xl border border-[#FF6B35]/20 flex flex-col gap-2.5">
                  <div className="flex items-start gap-2.5 justify-between">
                    <div className="flex gap-2">
                      <Sparkles size={14} className="text-[#FF6B35] mt-0.5" />
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-[#1E1007]">Gemini Auto-Sequence</span>
                        <p className="text-[10px] text-[#7A6B5F] mt-0.5 leading-relaxed">
                          Once imported, immediately trigger Gemini LLM analysis and compose high-performing initial email + follow-up copy templates.
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoAnalyze}
                        onChange={(e) => setAutoAnalyze(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-8 h-4 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-[#FF6B35]"></div>
                    </label>
                  </div>
                </div>

                {/* Spreadsheet Live First Rows Sheet Grid */}
                {previewData && (
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center pb-1">
                      <span className="text-xs font-bold text-[#1E1007] uppercase tracking-wide">Spreadsheet View (First {previewData.firstRows.length} Rows)</span>
                      <span className="text-[10px] text-[#A69588] font-semibold">{previewData.headers.length} headers detected</span>
                    </div>

                    <div className="overflow-x-auto border border-[#E7D6C8]/60 rounded-xl bg-white max-h-[180px]">
                      <table className="w-full text-left text-[11px] border-collapse bg-white">
                        <thead>
                          <tr className="bg-[#FAF6F2]/70 font-semibold border-b border-[#E7D6C8]/40">
                            {previewData.headers.map((h) => (
                              <th key={h} className="py-2 px-3 text-[#7A6B5F] whitespace-nowrap min-w-[90px]">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {previewData.firstRows.slice(0, 50).map((row, idx) => (
                            <tr key={idx} className="border-b border-[#FAF6F2]/30 hover:bg-slate-50">
                              {previewData.headers.map((_, colIdx) => (
                                <td key={colIdx} className="py-2 px-3 text-[#1E1007] truncate max-w-[120px]">{row[colIdx] || "-"}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {!importResult && (
            <div className="p-4 border-t border-[#FAF6F2] bg-[#FCFAF7]/60 flex gap-2">
              <button
                onClick={() => {
                  setPreviewSheet(null);
                  setPreviewData(null);
                }}
                className="flex-1 py-2.5 border border-[#E7D6C8] hover:bg-[#FAF6F2] font-semibold text-xs text-[#1E1007] rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                disabled={importing}
                onClick={handleExecuteImport}
                className="flex-[2] py-2.5 bg-[#FF6B35] hover:bg-[#FF6B35]/95 disabled:opacity-50 text-white font-medium text-xs rounded-xl transition-all shadow gap-2 flex items-center justify-center"
              >
                {importing ? (
                  <>
                    <Loader2 size={13} className="animate-spin text-white" />
                    <span>Importing Rows...</span>
                  </>
                ) : (
                  <>
                    <Play size={11} className="fill-white" />
                    <span>Run Import Pipeline</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
