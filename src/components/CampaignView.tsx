import React from "react";
import { 
  Sparkles, 
  Send, 
  Calendar, 
  FileText, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  ExternalLink,
  Clock,
  Inbox,
  Play,
  Pause,
  StopCircle,
  Save,
  CheckSquare,
  Square,
  RefreshCw,
  Zap,
  Info
} from "lucide-react";
import { Lead } from "../types";

interface CampaignViewProps {
  leads: Lead[];
  onGenerateCampaign: (leadId: string, customGoal?: string, serviceDesc?: string) => Promise<any>;
  onSyncDoc: (leadId: string) => Promise<any>;
  onSendEmail: (leadId: string, type: string, subject: string, body: string) => Promise<any>;
  
  onStartCampaign: (leadId: string) => Promise<any>;
  onPauseCampaign: (leadId: string) => Promise<any>;
  onResumeCampaign: (leadId: string) => Promise<any>;
  onStopCampaign: (leadId: string) => Promise<any>;
  onEditEmail: (leadId: string, stage: string, subject: string, body: string) => Promise<any>;
  onRegenerateStage: (leadId: string, stage: string, customGoal?: string, serviceDesc?: string) => Promise<any>;
  onTriggerScheduler: () => Promise<any>;
}

export default function CampaignView({ 
  leads, 
  onGenerateCampaign, 
  onSyncDoc, 
  onSendEmail,
  onStartCampaign,
  onPauseCampaign,
  onResumeCampaign,
  onStopCampaign,
  onEditEmail,
  onRegenerateStage,
  onTriggerScheduler
}: CampaignViewProps) {
  const [selectedLeadId, setSelectedLeadId] = React.useState<string>("");
  const [outreachGoal, setOutreachGoal] = React.useState("Schedule a introductory 10-minute discovery call directly on our booking link");
  const [serviceDescription, setServiceDescription] = React.useState("");
  
  // Bulk Selection State
  const [bulkCheckedIds, setBulkCheckedIds] = React.useState<string[]>([]);

  // Loading States
  const [generating, setGenerating] = React.useState(false);
  const [syncingDoc, setSyncingDoc] = React.useState(false);
  const [campaignActionLoading, setCampaignActionLoading] = React.useState(false);
  const [savingEdit, setSavingEdit] = React.useState(false);
  const [regeneratingStage, setRegeneratingStage] = React.useState(false);
  const [sendingEmail, setSendingEmail] = React.useState<string | null>(null);

  // Active review tab stage
  const [activeStageTab, setActiveStageTab] = React.useState<"initial" | "followup1" | "followup2" | "followup3">("initial");

  // Editable Subject & Body local copy values
  const [localSubject, setLocalSubject] = React.useState("");
  const [localBody, setLocalBody] = React.useState("");

  // Load custom pitch settings on mount or lead changes
  React.useEffect(() => {
    fetch("/api/settings")
      .then(res => res.json())
      .then(data => {
        if (data && data.business_description) {
          setServiceDescription(`${data.business_description}. Offered: ${data.services_offered}`);
        }
      });
  }, []);

  const currentLead = React.useMemo(() => {
    return leads.find(l => l.id === selectedLeadId) || null;
  }, [leads, selectedLeadId]);

  // Synchronize local edit fields when active lead or stage change
  React.useEffect(() => {
    if (currentLead && currentLead.emails) {
      const activeStage = activeStageTab;
      const emailField = activeStage === "initial" ? currentLead.emails.email1 :
                         activeStage === "followup1" ? currentLead.emails.followUp1 :
                         activeStage === "followup2" ? currentLead.emails.followUp2 : currentLead.emails.followUp3;
      setLocalSubject(emailField?.subject || "");
      setLocalBody(emailField?.body || "");
    } else {
      setLocalSubject("");
      setLocalBody("");
    }
  }, [selectedLeadId, activeStageTab, leads, currentLead]);

  // Select automatic default lead if none is selected
  React.useEffect(() => {
    if (!selectedLeadId && leads.length > 0) {
      setSelectedLeadId(leads[0].id);
    }
  }, [leads, selectedLeadId]);

  const handleGenerate = async () => {
    if (!selectedLeadId) {
      alert("Please select a Lead profile first.");
      return;
    }
    setGenerating(true);
    try {
      await onGenerateCampaign(selectedLeadId, outreachGoal, serviceDescription);
      await handleSyncDoc(selectedLeadId);
      setActiveStageTab("initial");
    } catch (err: any) {
      alert("Campaign compiler crashed: " + err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleSyncDoc = async (idToSync: string) => {
    setSyncingDoc(true);
    try {
      await onSyncDoc(idToSync);
    } catch (err: any) {
      console.warn("Docs writing threw error:", err.message);
    } finally {
      setSyncingDoc(false);
    }
  };

  // Bulk selection togglers
  const handleToggleLeadCheckbox = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid selecting as active context
    if (bulkCheckedIds.includes(id)) {
      setBulkCheckedIds(prev => prev.filter(item => item !== id));
    } else {
      setBulkCheckedIds(prev => [...prev, id]);
    }
  };

  const handleToggleSelectAll = () => {
    if (bulkCheckedIds.length === leads.length) {
      setBulkCheckedIds([]);
    } else {
      setBulkCheckedIds(leads.map(l => l.id));
    }
  };

  // Trigger Bulk send
  const handleStartBulkCampaigns = async () => {
    if (bulkCheckedIds.length === 0) return;
    const confirmBulk = window.confirm(`Launch automated outreach sequences on all ${bulkCheckedIds.length} checked leads simultaneously? This delivers Email 1 to all of them.`);
    if (!confirmBulk) return;

    setCampaignActionLoading(true);
    let successCount = 0;
    try {
      for (const leadId of bulkCheckedIds) {
        const target = leads.find(l => l.id === leadId);
        if (target && target.emails) {
          await onStartCampaign(leadId);
          successCount++;
        }
      }
      alert(`Bulk operations successfully executed! Launched campaigns for ${successCount} leads.`);
      setBulkCheckedIds([]);
    } catch (err: any) {
      alert("Bulk dispatch error: " + err.message);
    } finally {
      setCampaignActionLoading(false);
    }
  };

  // Individual campaign statuses controllers
  const handleStartLeadCampaign = async () => {
    if (!currentLead) return;
    if (!currentLead.emails) {
      alert("Prepare AI copies first using the 'Generate outreach sequence' button.");
      return;
    }
    setCampaignActionLoading(true);
    try {
      await onStartCampaign(currentLead.id);
      alert(`Campaign sequence successfully ignited! Email 1 has been delivered to ${currentLead.email} via Gmail.`);
    } catch (err: any) {
      alert("Failed launching sequence: " + err.message);
    } finally {
      setCampaignActionLoading(false);
    }
  };

  const handlePauseLeadCampaign = async () => {
    if (!currentLead) return;
    setCampaignActionLoading(true);
    try {
      await onPauseCampaign(currentLead.id);
      alert(`Campaign for ${currentLead.name} has been paused. No pending follow-up emails will be sent.`);
    } catch (err: any) {
      alert("Failed pausing: " + err.message);
    } finally {
      setCampaignActionLoading(false);
    }
  };

  const handleResumeLeadCampaign = async () => {
    if (!currentLead) return;
    setCampaignActionLoading(true);
    try {
      await onResumeCampaign(currentLead.id);
      alert(`Campaign sequence for ${currentLead.name} resumed. Followups are back in queue.`);
    } catch (err: any) {
      alert("Failed resuming: " + err.message);
    } finally {
      setCampaignActionLoading(false);
    }
  };

  const handleStopLeadCampaign = async () => {
    if (!currentLead) return;
    const confirmStop = window.confirm(`Permantently cancel all outstanding email follow-up tasks for ${currentLead.name}? This action cannot be undone.`);
    if (!confirmStop) return;

    setCampaignActionLoading(true);
    try {
      await onStopCampaign(currentLead.id);
      alert(`Campaign successfully terminated for ${currentLead.name}. All scheduled stages marked as cancelled.`);
    } catch (err: any) {
      alert("Failed stopping campaign: " + err.message);
    } finally {
      setCampaignActionLoading(false);
    }
  };

  // Trigger manual scheduler check instantly (playground evaluation delight!)
  const handleTriggerEvaluationCheck = async () => {
    setCampaignActionLoading(true);
    try {
      const resp = await onTriggerScheduler();
      alert(resp.message || "Automation engine sequence scan completed!");
    } catch (err: any) {
      alert("Trigger failed: " + err.message);
    } finally {
      setCampaignActionLoading(false);
    }
  };

  // Save current tab modifications
  const handleSaveEmailEdits = async () => {
    if (!currentLead) return;
    setSavingEdit(true);
    try {
      await onEditEmail(currentLead.id, activeStageTab, localSubject, localBody);
      alert("Writings successfully saved!");
    } catch (err: any) {
      alert("Failed updating write files: " + err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  // Regenerate stage text using AI API
  const handleRegenerateCurrentStage = async () => {
    if (!currentLead) return;
    setRegeneratingStage(true);
    try {
      await onRegenerateStage(currentLead.id, activeStageTab, outreachGoal, serviceDescription);
      alert("Generated fresh personalized copy for this stage via Gemini!");
    } catch (err: any) {
      alert("Regeneration failed: " + err.message);
    } finally {
      setRegeneratingStage(false);
    }
  };

  // Independent manual step check deliver now
  const handleSendNowSpecificStage = async () => {
    if (!currentLead) return;
    const confirmSend = window.confirm(`Deliver ONLY this specific stage instantly to ${currentLead.name} via Gmail?`);
    if (!confirmSend) return;

    setSendingEmail(activeStageTab);
    try {
      await onSendEmail(currentLead.id, activeStageTab, localSubject, localBody);
      alert("Individual message delivered! Check the thread in Gmail.");
    } catch (err: any) {
      alert("Failure sending email: " + err.message);
    } finally {
      setSendingEmail(null);
    }
  };

  // Compute stats or message history map for a lead
  const currentLeadMessages = React.useMemo(() => {
    return currentLead?.messages || [];
  }, [currentLead]);

  const initialMsg = currentLeadMessages.find(m => m.type === "initial");
  const f1Msg = currentLeadMessages.find(m => m.type === "followup1");
  const f2Msg = currentLeadMessages.find(m => m.type === "followup2");
  const f3Msg = currentLeadMessages.find(m => m.type === "followup3");

  // Determine stage visual values
  const getStageStatusLabel = (msg: any) => {
    if (!msg) return { text: "Pending", style: "bg-gray-100 text-gray-600 border border-gray-200" };
    if (msg.status === "sent") return { text: "✓ Sent", style: "bg-green-100 text-green-800 border border-green-200" };
    if (msg.status === "scheduled") return { text: "⏳ Scheduled", style: "bg-blue-100 text-blue-850 border border-blue-200" };
    if (msg.status === "paused") return { text: "暂停 Paused", style: "bg-amber-100 text-amber-850 border border-amber-200 animate-pulse" };
    if (msg.status === "failed") return { text: "✕ Stopped", style: "bg-rose-100 text-rose-800 border border-rose-200" };
    return { text: msg.status, style: "bg-stone-100 text-stone-700" };
  };

  return (
    <div id="campaign-viewport" className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 h-screen overflow-hidden w-full bg-[#FAF6F2]">
      
      {/* Left Column: Lead queue list with Bulk select capabilities */}
      <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E7D6C8] shadow-sm flex flex-col overflow-hidden h-full max-h-[calc(100vh-48px)]">
        <div className="p-4 border-b border-[#FAF6F2] bg-[#FAF6F2]/30 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1E1007]">Lead Outreach Queue</h2>
            <button 
              onClick={handleToggleSelectAll}
              className="text-[10px] text-[#FF6B35] font-bold hover:underline flex items-center gap-1"
            >
              {bulkCheckedIds.length === leads.length ? "Deselect All" : "Select All"}
            </button>
          </div>
          <p className="text-[10px] text-[#7A6B5F]">
            Check coordinates to trigger campaigns in bulk. Selected: <strong>{bulkCheckedIds.length}</strong>
          </p>

          {bulkCheckedIds.length > 0 && (
            <button
              onClick={handleStartBulkCampaigns}
              disabled={campaignActionLoading}
              className="w-full bg-[#FF6B35] hover:bg-[#FF6B35]/95 text-white py-1.5 px-3 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs"
            >
              {campaignActionLoading ? <Loader2 size={11} className="animate-spin" /> : <Zap size={11} />}
              <span>Launch Campaign on {bulkCheckedIds.length} Selected Leads</span>
            </button>
          )}
        </div>

        <div className="divide-y divide-[#FAF6F2] overflow-y-auto flex-1">
          {leads.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#A69588]">
              No leads currently registered. Sync spreadsheets first to establish target channels.
            </div>
          ) : (
            leads.map((lead) => {
              const hasDrafts = !!lead.emails;
              const isSelected = lead.id === selectedLeadId;
              const isChecked = bulkCheckedIds.includes(lead.id);
              const hasReply = lead.status === "Replied" || lead.reply_status === "Replied";

              const stateColors = lead.campaign_state === "Running" ? "bg-green-150 text-green-800" :
                                  lead.campaign_state === "Paused" ? "bg-amber-100 text-amber-800" :
                                  lead.campaign_state === "Stopped" ? "bg-rose-100 text-rose-800" : "bg-gray-100 text-gray-700";

              return (
                <div
                  key={lead.id}
                  onClick={() => setSelectedLeadId(lead.id)}
                  className={`w-full p-4 flex items-start gap-3 transition-colors cursor-pointer border-l-4 text-left ${
                    isSelected ? "bg-[#FF6B35]/5 border-[#FF6B35]" : "hover:bg-[#FAF6F2]/30 border-transparent"
                  }`}
                >
                  <button 
                    onClick={(e) => handleToggleLeadCheckbox(lead.id, e)}
                    className="mt-0.5 text-[#FF6B35] focus:outline-none"
                  >
                    {isChecked ? <CheckSquare size={15} /> : <Square size={15} />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-[#1E1007] truncate">{lead.name}</span>
                      <span className={`text-[8px] font-semibold px-1 py-0.2 rounded border ${
                        hasDrafts ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-orange-50 text-orange-800 border-orange-200"
                      }`}>
                        {hasDrafts ? "Drafted" : "No Draft"}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#7A6B5F] truncate block mt-0.5">{lead.company}</span>
                    <span className="text-[9px] text-[#A69588] truncate block mt-0.5">{lead.email}</span>
                    
                    {lead.campaign_state && (
                      <div className="flex gap-1.5 items-center mt-2">
                        <span className={`text-[8px] font-bold px-1 py-0.2 rounded ${stateColors}`}>
                          {lead.campaign_state}
                        </span>
                        {hasReply && (
                          <span className="text-[8px] font-bold px-1 py-0.2 bg-purple-100 text-purple-700 border border-purple-200 rounded">
                            Replied!
                          </span>
                        )}
                        {lead.thread_id && (
                          <span className="text-[8px] font-mono text-gray-400">
                            ID: {lead.thread_id.substring(0, 8)}...
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: Campaign review parameters, Status dashboard, and Interactive previews */}
      <div className="lg:col-span-8 flex flex-col gap-5 overflow-y-auto h-full pr-1 max-h-[calc(100vh-48px)]">
        
        {/* Step 1: AI Parameters setting box */}
        <div className="bg-white p-5 rounded-2xl border border-[#E7D6C8] shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-[#1E1007] uppercase tracking-wide flex items-center gap-1.5">
              <Sparkles size={14} className="text-[#FF6B35]" /> Core Copywriting Inputs
            </h2>
            <div className="flex gap-2">
              <button
                onClick={handleTriggerEvaluationCheck}
                disabled={campaignActionLoading}
                className="px-2.5 py-1.5 bg-[#1E1007] text-[#FAF6F2] hover:bg-[#1E1007]/90 text-[10px] font-bold rounded-lg flex items-center gap-1 transition-all"
                title="Runs daily background scheduler instantly to send any scheduled follow-ups!"
              >
                <Zap size={11} className="text-amber-400 animate-pulse" />
                <span>Simulate Scheduler Engine</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-bold text-[#7A6B5F] uppercase">Campaign Business Goal</label>
              <textarea 
                value={outreachGoal}
                onChange={(e) => setOutreachGoal(e.target.value)}
                placeholder="E.g., schedule a discovery call..."
                rows={2}
                className="p-2.5 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-lg outline-none text-[#1E1007] focus:border-[#FF6B35]/50 resize-none font-sans"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-bold text-[#7A6B5F] uppercase">Personalized Business Pitch</label>
              <textarea 
                value={serviceDescription}
                onChange={(e) => setServiceDescription(e.target.value)}
                placeholder="Business pitch..."
                rows={2}
                className="p-2.5 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-lg outline-none text-[#1E1007] focus:border-[#FF6B35]/50 resize-none font-sans"
              />
            </div>
          </div>

          <div className="flex justify-between items-center border-t border-[#FAF6F2] pt-3.5 mt-0.5">
            <div className="text-[11px] text-[#7A6B5F]">
              Lead Profile: <span className="font-bold text-[#1E1007]">{currentLead ? `${currentLead.name} (${currentLead.company})` : "None"}</span>
            </div>

            <button
              onClick={handleGenerate}
              disabled={generating || !selectedLeadId}
              className="px-4 py-2 bg-[#FF6B35] hover:bg-[#FF6B35]/95 text-white transition-all text-xs font-bold rounded-lg flex items-center gap-1.5 disabled:opacity-40"
            >
              {generating ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
              <span>{generating ? "Analyzing with Gemini..." : "Compose Outreach Campaign"}</span>
            </button>
          </div>
        </div>

        {/* Selected Lead campaign summary (Dash & Timeline) */}
        {currentLead && currentLead.emails ? (
          <div className="flex flex-col gap-5">
            
            {/* Lead Status Dashboard */}
            <div className="bg-white p-5 rounded-2xl border border-[#E7D6C8] shadow-xs flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-[#FAF6F2] pb-3">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E1007]">Campaign Status Dashboard</h3>
                  <p className="text-[10px] text-gray-400 mt-0.5">Active monitoring metrics for {currentLead.name}</p>
                </div>
                
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#7A6B5F]">Sequence Status:</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                    currentLead.campaign_state === "Running" ? "bg-green-50 text-green-700 border-green-200" :
                    currentLead.campaign_state === "Paused" ? "bg-amber-50 text-amber-700 border-amber-200" :
                    currentLead.campaign_state === "Stopped" ? "bg-rose-50 text-rose-700 border-rose-200" :
                    "bg-gray-50 text-gray-600 border-gray-200"
                  }`}>
                    {currentLead.campaign_state || "Unstarted"}
                  </span>
                </div>
              </div>

              {/* Status metrics grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-[#FAF6F2]/40 p-4 rounded-xl border border-gray-100">
                <div className="flex flex-col">
                  <span className="text-[9px] text-[#7A6B5F] uppercase font-bold">Email 1 (Intro)</span>
                  <span className={`text-xs font-semibold mt-1 px-2 py-0.5 rounded w-fit ${getStageStatusLabel(initialMsg).style}`}>
                    {getStageStatusLabel(initialMsg).text}
                  </span>
                </div>

                <div className="flex flex-col">
                  <span className="text-[9px] text-[#7A6B5F] uppercase font-bold">Followup 1 (Day 3)</span>
                  <span className={`text-xs font-semibold mt-1 px-2 py-0.5 rounded w-fit ${getStageStatusLabel(f1Msg).style}`}>
                    {getStageStatusLabel(f1Msg).text}
                  </span>
                </div>

                <div className="flex flex-col">
                  <span className="text-[9px] text-[#7A6B5F] uppercase font-bold">Followup 2 (Day 7)</span>
                  <span className={`text-xs font-semibold mt-1 px-2 py-0.5 rounded w-fit ${getStageStatusLabel(f2Msg).style}`}>
                    {getStageStatusLabel(f2Msg).text}
                  </span>
                </div>

                <div className="flex flex-col">
                  <span className="text-[9px] text-[#7A6B5F] uppercase font-bold">Followup 3 (Day 14)</span>
                  <span className={`text-xs font-semibold mt-1 px-2 py-0.5 rounded w-fit ${getStageStatusLabel(f3Msg).style}`}>
                    {getStageStatusLabel(f3Msg).text}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-t border-[#FAF6F2] pt-3.5">
                <div className="text-[10px] text-gray-500">
                  {currentLead.thread_id ? (
                    <span className="flex items-center gap-1 font-mono text-[9px] bg-gray-50 p-1 rounded border">
                      <Inbox size={10} className="text-gray-400" /> Connected Thread ID: {currentLead.thread_id}
                    </span>
                  ) : (
                    <span>No thread generated. Will initialize on start.</span>
                  )}
                </div>

                {/* Automation triggers */}
                <div className="flex gap-2 w-full sm:w-auto">
                  {(!currentLead.campaign_state || currentLead.campaign_state === "Unstarted" || currentLead.campaign_state === "Stopped") ? (
                    <button
                      onClick={handleStartLeadCampaign}
                      disabled={campaignActionLoading}
                      className="w-full sm:w-auto px-4 py-2 bg-[#FF6B35] text-white hover:bg-[#FF6B35]/90 transition-all font-bold text-[11px] rounded-lg flex items-center justify-center gap-1"
                    >
                      {campaignActionLoading ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />}
                      <span>Send Campaign</span>
                    </button>
                  ) : (
                    <>
                      {currentLead.campaign_state === "Running" ? (
                        <button
                          onClick={handlePauseLeadCampaign}
                          disabled={campaignActionLoading}
                          className="px-3 py-1.5 border border-[#E7D6C8] text-amber-700 bg-amber-50 hover:bg-amber-100 transition-all font-bold text-[11px] rounded-lg flex items-center gap-1"
                        >
                          {campaignActionLoading ? <Loader2 size={11} className="animate-spin" /> : <Pause size={11} />}
                          <span>Pause</span>
                        </button>
                      ) : (
                        <button
                          onClick={handleResumeLeadCampaign}
                          disabled={campaignActionLoading}
                          className="px-3 py-1.5 border border-[#E7D6C8] text-green-700 bg-green-50 hover:bg-green-100 transition-all font-bold text-[11px] rounded-lg flex items-center gap-1"
                        >
                          {campaignActionLoading ? <Loader2 size={11} className="animate-spin" /> : <Play size={11} />}
                          <span>Resume</span>
                        </button>
                      )}

                      <button
                        onClick={handleStopLeadCampaign}
                        disabled={campaignActionLoading}
                        className="px-3 py-1.5 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 transition-all font-semibold text-[11px] rounded-lg flex items-center gap-1"
                      >
                        {campaignActionLoading ? <Loader2 size={11} className="animate-spin" /> : <StopCircle size={11} />}
                        <span>Stop Campaign</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Email stage reviews and preview cards */}
            <div className="bg-white rounded-2xl border border-[#E7D6C8] overflow-hidden shadow-sm flex flex-col">
              <div className="p-4 border-b border-[#FAF6F2] bg-[#FAF6F2]/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex flex-col">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E1007]">Sequence Preview & Editor</h3>
                  {currentLead.google_doc_url && (
                    <a 
                      href={currentLead.google_doc_url} 
                      target="_blank" 
                      rel="noreferrer"
                      className="text-[10px] text-blue-600 font-bold flex items-center gap-0.5 mt-0.5 hover:underline"
                    >
                      <FileText size={11} className="text-blue-500" /> View Sync Doc <ExternalLink size={8} />
                    </a>
                  )}
                </div>

                {/* Sub tabs lists */}
                <div className="flex gap-1 bg-[#FAF6F2] p-1 rounded-lg border border-[#E7D6C8]/40">
                  {[
                    { id: "initial", label: "Email 1 (Day 1)" },
                    { id: "followup1", label: "Follow 1 (Day 3)" },
                    { id: "followup2", label: "Follow 2 (Day 7)" },
                    { id: "followup3", label: "Follow 3 (Day 14)" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveStageTab(tab.id as any)}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded transition-all ${
                        activeStageTab === tab.id 
                          ? "bg-white text-[#FF6B35] shadow-xs" 
                          : "text-[#7A6B5F] hover:text-[#1E1007]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Editable Frame */}
              <div className="p-5 flex flex-col gap-4">
                <div className="flex items-center gap-2 bg-[#FAF6F2]/70 px-3 py-1.5 rounded-lg text-[10px] text-gray-500 font-medium">
                  <Info size={11} className="text-[#FF6B35]" />
                  <span>Recipient: <strong>{currentLead.name} ({currentLead.email})</strong></span>
                  <span className="mx-2 text-gray-300">|</span>
                  <span>Scheduled date: 
                    <strong> {activeStageTab === "initial" ? "Immediate Launch (Day 1)" : 
                    activeStageTab === "followup1" ? "3 Days from Start" :
                    activeStageTab === "followup2" ? "7 Days from Start" : "14 Days from Start"}</strong>
                  </span>
                </div>

                {/* Subject field */}
                <div className="bg-[#FAF6F2] p-2.5 rounded-lg border border-[#E7D6C8]/50 flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B5F] w-12 border-r border-[#E7D6C8] pr-1.5 text-center">Subject</span>
                  <input 
                    type="text"
                    value={localSubject}
                    onChange={(e) => setLocalSubject(e.target.value)}
                    className="flex-1 text-xs bg-transparent outline-none text-[#1E1007] font-semibold border-none p-0 focus:ring-0"
                    placeholder="Enter email subject line..."
                  />
                </div>

                {/* Body Content */}
                <div className="relative">
                  <textarea 
                    value={localBody}
                    onChange={(e) => setLocalBody(e.target.value)}
                    rows={10}
                    className="w-full p-4 text-xs font-sans bg-[#FAF6F2]/20 border border-[#E7D6C8]/60 rounded-xl outline-none text-[#1E1007] leading-relaxed focus:border-[#FF6B35]/40"
                    placeholder="Enter email content body messages..."
                  />
                </div>

                {/* Action panel */}
                <div className="flex flex-wrap justify-between items-center bg-[#FAF6F2]/50 p-4 rounded-xl border border-[#E7D6C8]/40 gap-3">
                  <div className="flex items-center gap-2 text-[10px] text-[#7A6B5F]">
                    <Clock size={13} className="text-[#FF6B35]" />
                    <span>Modifications will sync directly upon saving files.</span>
                  </div>

                  <div className="flex gap-2 items-center flex-wrap">
                    {/* Save Edits button */}
                    <button
                      onClick={handleSaveEmailEdits}
                      disabled={savingEdit}
                      className="px-3 py-1.5 bg-white text-gray-700 hover:bg-gray-50 border border-[#E7D6C8] font-bold rounded-lg text-[10px] flex items-center gap-1"
                    >
                      {savingEdit ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />}
                      <span>Save Draft</span>
                    </button>

                    {/* Regenerate Stage with Gemini */}
                    <button
                      onClick={handleRegenerateCurrentStage}
                      disabled={regeneratingStage}
                      className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#FF6B35] font-bold rounded-lg text-[10px] flex items-center gap-1"
                    >
                      {regeneratingStage ? <Loader2 size={11} className="animate-spin" /> : <RefreshCw size={11} />}
                      <span>Regenerate Stage</span>
                    </button>

                    {/* Immediate specific send now */}
                    <button
                      onClick={handleSendNowSpecificStage}
                      disabled={sendingEmail !== null}
                      className="px-4 py-1.5 bg-[#1E1007] text-white hover:bg-[#1E1007]/90 font-bold rounded-lg text-[10px] flex items-center gap-1"
                    >
                      {sendingEmail === activeStageTab ? <Loader2 size={11} className="animate-spin" /> : <Send size={11} />}
                      <span>Send Now</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Timeline graphic visual checks */}
              <div className="mx-5 mb-5 p-4 border border-[#E7D6C8]/50 rounded-xl bg-orange-50/10 flex flex-col gap-2 bg-[#FAF6F2]/30">
                <span className="text-[9px] uppercase font-bold tracking-wider text-[#FF6B35]">Outreach Campaign Sequence Timeline</span>
                <div className="flex items-center justify-between text-[11px] text-[#7A6B5F] mt-2 relative">
                  
                  <div className="flex flex-col items-center z-10">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold border-2 ${
                      initialMsg?.status === "sent" ? "bg-green-500 text-white border-green-600" : "bg-white text-gray-700 border-gray-300"
                    }`}>1</div>
                    <span className="font-bold text-[#1E1007] mt-1 text-[10px]">Email 1</span>
                    <span className="text-[8px] text-[#A69588]">Day 1 (Immediate)</span>
                  </div>

                  <div className="flex-1 h-0.5 bg-[#E7D6C8]/50 mx-2 mb-4"></div>

                  <div className="flex flex-col items-center z-10">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold border-2 ${
                      f1Msg?.status === "sent" ? "bg-green-500 text-white border-green-600" :
                      f1Msg?.status === "scheduled" ? "bg-blue-400 text-white border-blue-500" : "bg-white text-gray-700 border-gray-300"
                    }`}>2</div>
                    <span className="font-semibold text-[#1E1007] mt-1 text-[10px]">Follow up 1</span>
                    <span className="text-[8px] text-[#A69588]">Day 3 (+3d)</span>
                  </div>

                  <div className="flex-1 h-0.5 bg-[#E7D6C8]/50 mx-2 mb-4"></div>

                  <div className="flex flex-col items-center z-10">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold border-2 ${
                      f2Msg?.status === "sent" ? "bg-green-500 text-white border-green-600" :
                      f2Msg?.status === "scheduled" ? "bg-blue-400 text-white border-blue-500" : "bg-white text-gray-700 border-gray-300"
                    }`}>3</div>
                    <span className="font-semibold text-[#1E1007] mt-1 text-[10px]">Follow up 2</span>
                    <span className="text-[8px] text-[#A69588]">Day 7 (+4d)</span>
                  </div>

                  <div className="flex-1 h-0.5 bg-[#E7D6C8]/50 mx-2 mb-4"></div>

                  <div className="flex flex-col items-center z-10">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold border-2 ${
                      f3Msg?.status === "sent" ? "bg-green-500 text-white border-green-600" :
                      f3Msg?.status === "scheduled" ? "bg-blue-400 text-white border-blue-500" : "bg-white text-gray-700 border-gray-300"
                    }`}>4</div>
                    <span className="font-semibold text-[#1E1007] mt-1 text-[10px]">Follow up 3</span>
                    <span className="text-[8px] text-[#A69588]">Day 14 (+7d)</span>
                  </div>

                </div>
                <p className="text-[8.5px] text-[#A69588] leading-tight text-center mt-2.5 border-t border-[#E7D6C8]/20 pt-1.5">
                  Follow-ups are active as long as the campaign is kept in running mode. If the recipient replies, all scheduled/paused steps terminate instantly to prioritize human dialogue.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-24 bg-white rounded-2xl border border-dashed border-[#E7D6C8] flex flex-col items-center justify-center text-center p-6 shadow-sm">
            <Inbox size={48} className="text-[#E7D6C8] mb-3" />
            <span className="text-xs font-semibold text-[#1E1007]">Campaign generator is empty</span>
            <p className="text-[11px] text-[#7A6B5F] max-w-sm mt-1 leading-relaxed">Select a lead from the queue list on the left to configure custom pitch goals and build targeted follow-up threads.</p>
          </div>
        )}
      </div>

    </div>
  );
}
