import React from "react";
import { 
  Search, 
  Filter, 
  Trash2, 
  Shuffle, 
  TrendingUp, 
  FileSpreadsheet, 
  FolderPlus, 
  Sparkles, 
  ChevronDown, 
  X,
  Loader2,
  FileCheck,
  CheckCircle,
  ExternalLink,
  Users
} from "lucide-react";
import { Lead } from "../types";

interface LeadsViewProps {
  leads: Lead[];
  onImportLeads: (spreadsheetId: string, sheetName: string) => Promise<any>;
  onAnalyzeLead: (leadId: string) => Promise<any>;
  onBulkDeleteLeads: (ids: string[]) => Promise<any>;
  onSyncSheet: (leadId: string) => Promise<any>;
}

export default function LeadsView({ leads, onImportLeads, onAnalyzeLead, onBulkDeleteLeads, onSyncSheet }: LeadsViewProps) {
  // Filters & State Management
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("All");
  const [industryFilter, setIndustryFilter] = React.useState("All");
  const [sortField, setSortField] = React.useState<keyof Lead>("name");
  const [sortAsc, setSortAsc] = React.useState(true);

  // Sheets importing trigger
  const [spreadsheetId, setSpreadsheetId] = React.useState("1vK_pWb3gU9f2NnC_mockSpreadsheetId");
  const [sheetName, setSheetName] = React.useState("Sheet1");
  const [importing, setImporting] = React.useState(false);
  const [importCount, setImportCount] = React.useState<number | null>(null);

  // Bulk Actions
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  
  // Drawer Analysis View
  const [focusedLead, setFocusedLead] = React.useState<Lead | null>(null);
  const [analyzingLeadId, setAnalyzingLeadId] = React.useState<string | null>(null);
  const [syncingStatus, setSyncingStatus] = React.useState<string | null>(null);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!spreadsheetId.trim()) return;
    setImporting(true);
    setImportCount(null);
    try {
      const data = await onImportLeads(spreadsheetId, sheetName);
      setImportCount(data.importedCount);
      setTimeout(() => setImportCount(null), 5000); // fade out notice
    } catch (err: any) {
      alert("Spreadsheet import error details: " + err.message);
    } finally {
      setImporting(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    const confirmDelete = window.confirm(`Permanently remove ${selectedIds.length} lead profile(s)? This clears associated generated records.`);
    if (!confirmDelete) return;

    try {
      await onBulkDeleteLeads(selectedIds);
      setSelectedIds([]);
    } catch (err: any) {
      alert("Deletion processing failed: " + err.message);
    }
  };

  const handleAnalyze = async (leadId: string) => {
    setAnalyzingLeadId(leadId);
    try {
      const analyzedResult = await onAnalyzeLead(leadId);
      // Update focused lead representation if currently reviewing
      if (focusedLead && focusedLead.id === leadId) {
        setFocusedLead({ ...focusedLead, ai_analysis: analyzedResult.analysis });
      }
    } catch (err: any) {
      alert("AI analysis generation failure: " + err.message);
    } finally {
      setAnalyzingLeadId(null);
    }
  };

  const handleSyncToSheets = async (leadId: string) => {
    setSyncingStatus("spreadsheet");
    try {
      await onSyncSheet(leadId);
      alert("Outreach statistics columns synced back to Google Sheets row!");
    } catch (err: any) {
      alert("Failed to write sheets cells: " + err.message);
    } finally {
      setSyncingStatus(null);
    }
  };

  // Toggle checks
  const handleToggleSelectAll = () => {
    if (selectedIds.length === filteredSortedLeads.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredSortedLeads.map(l => l.id));
    }
  };

  const handleToggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(selectedId => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Get unique industries for Filter dropdown
  const industries = ["All", ...Array.from(new Set(leads.map(l => l.industry).filter(Boolean)))];

  // Filtering + Sorting computations
  const filteredSortedLeads = React.useMemo(() => {
    return leads
      .filter((lead) => {
        const matchesSearch = 
          lead.name.toLowerCase().includes(search.toLowerCase()) || 
          lead.company.toLowerCase().includes(search.toLowerCase()) || 
          lead.email.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === "All" || lead.status === statusFilter;
        const matchesIndustry = industryFilter === "All" || lead.industry === industryFilter;
        return matchesSearch && matchesStatus && matchesIndustry;
      })
      .sort((a, b) => {
        const aVal = a[sortField] || "";
        const bVal = b[sortField] || "";
        if (typeof aVal === "string" && typeof bVal === "string") {
          return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        }
        return 0;
      });
  }, [leads, search, statusFilter, industryFilter, sortField, sortAsc]);

  const requestSort = (field: keyof Lead) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  return (
    <div id="leads-viewport" className="p-8 flex flex-col gap-6 max-h-screen overflow-y-auto w-full">
      {/* Import panel card */}
      <div className="bg-white p-6 rounded-2xl border border-[#E7D6C8] shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#1E1007] tracking-tight">Sync New Lead Datasets</h1>
          <p className="text-xs text-[#7A6B5F] mt-1">
            Import records instantly from any connected Google Sheets spreadsheet to begin.
          </p>
        </div>

        <form onSubmit={handleImport} className="flex gap-2 w-full md:w-auto flex-wrap">
          <input 
            type="text" 
            placeholder="Spreadsheet ID" 
            value={spreadsheetId}
            onChange={(e) => setSpreadsheetId(e.target.value)}
            className="px-3 py-2 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl outline-none placeholder:text-[#A69588] text-[#1E1007] min-w-[200px]"
          />
          <input 
            type="text" 
            placeholder="Sheet Name (Sheet1)" 
            value={sheetName}
            onChange={(e) => setSheetName(e.target.value)}
            className="px-2 py-2 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl outline-none text-[#1E1007] w-24"
          />
          <button 
            type="submit" 
            disabled={importing}
            className="px-4 py-2 bg-[#1E1007] text-white hover:bg-[#1E1007]/90 transition-all font-semibold rounded-xl text-xs flex items-center gap-2"
          >
            {importing ? <Loader2 size={13} className="animate-spin" /> : <FileSpreadsheet size={13} />}
            <span>{importing ? "Importing..." : "Sync Sheet"}</span>
          </button>
        </form>
      </div>

      {importCount !== null && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle size={14} className="text-emerald-600" />
          <span>Successfully synchronized <strong>{importCount}</strong> lead entries from Sheets.</span>
        </div>
      )}

      {/* Grid search + Filters section */}
      <div className="bg-white rounded-2xl border border-[#E7D6C8] overflow-hidden shadow-sm flex flex-col">
        <div className="p-4 border-b border-[#FAF6F2] flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex gap-2 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[#A69588]">
                <Search size={14} />
              </span>
              <input 
                type="text" 
                placeholder="Search leads name, company..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-3 py-2 w-full text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl outline-none text-[#1E1007]"
              />
            </div>

            {/* Status Selector */}
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2 py-2 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl outline-none text-[#1E1007] pr-6"
            >
              <option value="All">All Statuses</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Replied">Replied</option>
              <option value="Interested">Interested</option>
              <option value="Meeting Booked">Meeting Booked</option>
              <option value="Not Interested">Not Interested</option>
            </select>

            {/* Industry Selector */}
            <select
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              className="px-2 py-2 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl outline-none text-[#1E1007] pr-6 max-w-[150px]"
            >
              <option value="All">All Industries</option>
              {industries.slice(1).map((ind, i) => (
                <option key={i} value={String(ind)}>{String(ind)}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            {selectedIds.length > 0 && (
              <button 
                onClick={handleBulkDelete}
                className="px-3 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-semibold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
              >
                <Trash2 size={13} />
                <span>Remove ({selectedIds.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Lead Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF6F2] text-[10px] font-bold uppercase tracking-wider text-[#7A6B5F] border-b border-[#E7D6C8]">
                <th className="py-3 px-4 w-10">
                  <input 
                    type="checkbox" 
                    checked={filteredSortedLeads.length > 0 && selectedIds.length === filteredSortedLeads.length}
                    onChange={handleToggleSelectAll}
                    className="rounded text-[#FF6B35] focus:ring-[#FF6B35]"
                  />
                </th>
                <th className="py-3 px-4 cursor-pointer" onClick={() => requestSort("name")}>Lead Client</th>
                <th className="py-3 px-4 cursor-pointer" onClick={() => requestSort("company")}>Company</th>
                <th className="py-3 px-4 cursor-pointer" onClick={() => requestSort("industry")}>Industry</th>
                <th className="py-3 px-4 cursor-pointer" onClick={() => requestSort("status")}>Pipeline Status</th>
                <th className="py-3 px-4">Deep Insights</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FAF6F2]">
              {filteredSortedLeads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-[#A69588]">
                    No leads matching filters or sheets lists. Create or load spreadsheet data.
                  </td>
                </tr>
              ) : (
                filteredSortedLeads.map((lead) => {
                  const isChecked = selectedIds.includes(lead.id);
                  const isAnalyzing = analyzingLeadId === lead.id;
                  const hasAnalysis = !!lead.ai_analysis;
                  
                  return (
                    <tr 
                      key={lead.id} 
                      className={`text-xs hover:bg-[#FAF6F2]/40 transition-colors ${isChecked ? "bg-orange-50/20" : ""}`}
                    >
                      <td className="py-3 px-4">
                        <input 
                          type="checkbox" 
                          checked={isChecked}
                          onChange={() => handleToggleSelectOne(lead.id)}
                          className="rounded text-[#FF6B35] focus:ring-[#FF6B35]"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-[#1E1007]">{lead.name}</span>
                          <span className="text-[10px] text-[#7A6B5F]">{lead.email}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <span className="font-medium text-[#1E1007]">{lead.company}</span>
                          <span className="text-[10px] text-[#A69588] hover:underline cursor-pointer flex items-center gap-0.5">
                            {lead.website} <ExternalLink size={8} />
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#5C4D43] font-medium">{lead.industry}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                          lead.status === "New" ? "bg-amber-50 text-amber-700 border border-amber-200" :
                          lead.status === "Contacted" ? "bg-blue-50 text-blue-700 border border-blue-200" :
                          lead.status === "Replied" ? "bg-purple-50 text-purple-700 border border-purple-200" :
                          lead.status === "Interested" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                          lead.status === "Meeting Booked" ? "bg-orange-50 text-[#FF6B35] border border-[#FF6B35]/30" :
                          "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}>
                          {lead.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {isAnalyzing ? (
                          <span className="text-[10px] text-[#FF6B35] flex items-center gap-1 font-semibold animate-pulse">
                            <Loader2 size={11} className="animate-spin" /> Analyzing...
                          </span>
                        ) : hasAnalysis ? (
                          <button 
                            onClick={() => setFocusedLead(lead)}
                            className="text-[10px] text-[#FF6B35] hover:underline font-bold flex items-center gap-0.5"
                          >
                            <CheckCircle size={10} className="text-emerald-500" /> View Analysis
                          </button>
                        ) : (
                          <button 
                            onClick={() => handleAnalyze(lead.id)}
                            className="text-[10px] text-[#7A6B5F] hover:text-[#FF6B35] hover:underline font-bold flex items-center gap-1"
                          >
                            <Sparkles size={10} className="text-[#FF6B35]" /> Generate Analysis
                          </button>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button 
                          onClick={() => setFocusedLead(lead)}
                          className="px-2.5 py-1 text-[10px] bg-[#FAF6F2] hover:bg-[#E7D6C8]/40 text-[#1E1007] border border-[#E7D6C8] font-bold rounded-lg transition-all"
                        >
                          Review CRM
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slideout Detailed Drawer Modal */}
      {focusedLead && (
        <div className="fixed inset-0 bg-black/40 z-50 flex justify-end">
          <div className="w-full max-w-xl bg-white h-screen shadow-2xl flex flex-col justify-between overflow-hidden animate-slide-in">
            {/* Header */}
            <div className="p-6 border-b border-[#FAF6F2] flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#FF6B35] text-white flex items-center justify-center font-bold">
                  {focusedLead.name[0]}
                </div>
                <div>
                  <h3 className="font-bold text-[#1E1007] text-base">{focusedLead.name}</h3>
                  <p className="text-xs text-[#7A6B5F]">{focusedLead.company} | Row {focusedLead.workspace_sheet_row || "N/A"}</p>
                </div>
              </div>
              <button 
                onClick={() => setFocusedLead(null)}
                className="p-1.5 hover:bg-[#FAF6F2] rounded-lg transition-colors text-[#A69588]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Inner Dashboard */}
            <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-5">
              {/* Profile card fields */}
              <div className="grid grid-cols-2 gap-4 bg-[#FAF6F2] p-4 rounded-xl border border-[#E7D6C8]/50">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B5F]">Primary Email</span>
                  <p className="text-xs text-[#1E1007] font-semibold truncate mt-0.5">{focusedLead.email}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B5F]">Industry Type</span>
                  <p className="text-xs text-[#1E1007] font-semibold mt-0.5">{focusedLead.industry || "Unspecified"}</p>
                </div>
                <div className="col-span-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B5F]">Original Row Notes</span>
                  <p className="text-xs text-[#5C4D43] leading-relaxed mt-1">{focusedLead.notes || "No custom notes imported."}</p>
                </div>
              </div>

              {/* Gemini Analysis View Section */}
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center border-b border-orange-100 pb-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF6B35] flex items-center gap-1.5">
                    <Sparkles size={14} /> Gemini Lead Insights
                  </h4>
                  {!focusedLead.ai_analysis && (
                    <button
                      onClick={() => handleAnalyze(focusedLead.id)}
                      disabled={analyzingLeadId !== null}
                      className="text-xs bg-[#FF6B35] text-white px-2.5 py-1 rounded-lg font-semibold hover:bg-[#FF6B35]/90 transition-all flex items-center gap-1"
                    >
                      {analyzingLeadId ? <Loader2 size={11} className="spin" /> : null}
                      <span>Perform Analysis</span>
                    </button>
                  )}
                </div>

                {focusedLead.ai_analysis ? (
                  <div className="flex flex-col gap-3.5 mt-1">
                    <div>
                      <span className="text-[10px] font-semibold text-[#1E1007] uppercase">Business Summary:</span>
                      <p className="text-xs text-[#5C4D43] leading-relaxed mt-0.5 bg-orange-50/20 p-2.5 rounded-lg border border-orange-50">
                        {focusedLead.ai_analysis.summary}
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-[#1E1007] uppercase">Likely Operational Challenges:</span>
                      <p className="text-xs text-[#5C4D43] leading-relaxed mt-0.5">
                        {focusedLead.ai_analysis.challenges}
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-[#1E1007] uppercase">Website and Digital Presence Gaps:</span>
                      <p className="text-xs text-[#5C4D43] leading-relaxed mt-0.5">
                        {focusedLead.ai_analysis.observations}
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-[#FF6B35] uppercase bg-[#FF6B35]/10 px-2 py-0.5 rounded">Cold Pitch hooks & opportunities:</span>
                      <p className="text-xs text-[#1E1007] font-medium leading-relaxed mt-1 border-l-2 border-[#FF6B35] pl-2">
                        {focusedLead.ai_analysis.opportunities}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="py-8 bg-[#FAF6F2]/30 rounded-xl border border-dashed border-[#E7D6C8] flex flex-col items-center text-center justify-center">
                    <Users size={24} className="text-[#A69588] mb-1.5 animate-pulse" />
                    <span className="text-xs font-semibold text-[#7A6B5F]">AI Analysis has not been requested</span>
                    <p className="text-[10px] text-[#A69588] mt-0.5 leading-relaxed">Trigger analysis above to generate summary, observations, and sales opportunities using Gemini.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Sync actions buttons tray */}
            <div className="p-6 border-t border-[#FAF6F2] bg-[#FAF6F2]/30 flex flex-col gap-2">
              <span className="text-[9px] uppercase font-bold tracking-wider text-[#A69588]">Workspace Sync Automation</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleSyncToSheets(focusedLead.id)}
                  disabled={syncingStatus !== null || !focusedLead.ai_analysis}
                  className="flex items-center justify-center gap-2 py-2 border border-[#E7D6C8] hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 bg-white transition-all text-xs font-semibold text-[#1E1007] rounded-xl disabled:opacity-40"
                >
                  <FileSpreadsheet size={13} className="text-emerald-600" />
                  <span>Update Google Sheet</span>
                </button>
                
                <button
                  onClick={() => alert("Note: Google Docs generation is fully synchronized when you generate the campaign sequences inside the AI Outreach screen.")}
                  className="flex items-center justify-center gap-2 py-2 border border-[#E7D6C8] bg-white transition-all text-xs font-semibold text-[#5C4D43] rounded-xl hover:bg-[#FAF6F2]"
                >
                  <FolderPlus size={13} className="text-blue-500" />
                  <span>Interactive Doc Info</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
