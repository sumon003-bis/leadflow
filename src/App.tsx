import React from "react";
import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import LeadsView from "./components/LeadsView";
import CampaignView from "./components/CampaignView";
import SheetsView from "./components/SheetsView";
import DocsView from "./components/DocsView";
import GmailView from "./components/GmailView";
import SettingsView from "./components/SettingsView";
import LoginView from "./components/LoginView";
import CalendarView from "./components/CalendarView";
import { UserProfile, Lead, Campaign, Reply, AISettings } from "./types";
import { Loader2 } from "lucide-react";

export default function App() {
  const [user, setUser] = React.useState<UserProfile | null>(null);
  const [sessionToken, setSessionToken] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  // Active navigation tab
  const [activeTab, setActiveTab] = React.useState<string>("dashboard");

  // CRM Data States
  const [leads, setLeads] = React.useState<Lead[]>([]);
  const [campaigns, setCampaigns] = React.useState<Campaign[]>([]);
  const [replies, setReplies] = React.useState<Reply[]>([]);

  // Synchronize overall state
  const loadWorkspaceData = async () => {
    try {
      // 1. Load User Session
      const userRes = await fetch("/api/user");
      if (userRes.ok) {
        const userData = await userRes.json();
        if (userData && userData.id !== "guest" && userData.googleConnected) {
          setUser(userData);
          setSessionToken(userData.token || "session_token");
        } else {
          setUser(null);
          setSessionToken(null);
        }
      }

      // 2. Load Leads
      const leadsRes = await fetch("/api/leads");
      if (leadsRes.ok) {
        const leadList = await leadsRes.json();
        setLeads(leadList);
      }

      // 3. Load Campaigns & Computed Telemetry
      const campResponse = await fetch("/api/settings");
      if (campResponse.ok) {
        // Compute statistics based on database log fields
        const activeCamp: Campaign = {
          id: "camp-1",
          user_id: "user-1",
          name: "Q2 Digital Expansion Strategy",
          status: "Active",
          leads_count: leads.length,
          sent_count: leads.filter(l => l.status !== "New").length,
          reply_count: replies.length,
          created_at: new Date().toISOString()
        };
        setCampaigns([activeCamp]);
      }
    } catch (err) {
      console.error("Workspace synchronization failure:", err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadWorkspaceData();
    
    // Add dynamic listeners for cross-panel imports and auto-sync checks
    window.addEventListener("crm_data_sync", loadWorkspaceData);
    return () => {
      window.removeEventListener("crm_data_sync", loadWorkspaceData);
    };
  }, [sessionToken]);

  // Auth Operations
  const handleLoginSuccess = (token: string, profile: any) => {
    setSessionToken(token);
    setUser(profile);
    loadWorkspaceData();
  };

  const handleLogout = async () => {
    const confirmLogout = window.confirm("Disconnect security sessions and logout from LeadFlow AI?");
    if (!confirmLogout) return;

    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setSessionToken(null);
      setLeads([]);
      setCampaigns([]);
      setReplies([]);
    } catch (err) {
      console.error("Logout error: ", err);
    }
  };

  // Lead Imports API
  const handleImportLeads = async (spreadsheetId: string, sheetName: string) => {
    const response = await fetch("/api/leads/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ spreadsheetId, sheetName })
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || "Sheet import failure.");
    }
    const data = await response.json();
    await loadWorkspaceData();
    return data;
  };

  // Lead Analysis Trigger
  const handleAnalyzeLead = async (leadId: string) => {
    const response = await fetch("/api/leads/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId })
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || "Analysis routine crashed.");
    }
    const data = await response.json();
    await loadWorkspaceData();
    return data;
  };

  // Sync to Sheet Row Trigger
  const handleSyncSheet = async (leadId: string) => {
    const response = await fetch("/api/workspace/sync-sheet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId })
    });
    if (!response.ok) {
      throw new Error("Failed to write to Google Sheets cells.");
    }
    return response.json();
  };

  // Sync to Google Doc Trigger
  const handleSyncDoc = async (leadId: string) => {
    const response = await fetch("/api/workspace/sync-doc", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId })
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || "Docs sync collapsed.");
    }
    const data = await response.json();
    await loadWorkspaceData();
    return data;
  };

  // Bulk Delete Trigger
  const handleBulkDeleteLeads = async (ids: string[]) => {
    const response = await fetch("/api/leads/bulk-delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids })
    });
    if (!response.ok) {
      throw new Error("Bulk deletion process crashed.");
    }
    await loadWorkspaceData();
    return response.json();
  };

  // Campaign Generator Routine
  const handleGenerateCampaign = async (leadId: string, customGoal?: string, serviceDesc?: string) => {
    const response = await fetch("/api/campaigns/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId, outreachGoal: customGoal, customServiceDescription: serviceDesc })
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || "AI copy generation crashed.");
    }
    const data = await response.json();
    await loadWorkspaceData();
    return data;
  };

  // Gmail Sender Integration
  const handleSendEmail = async (leadId: string, type: string, subject: string, body: string) => {
    const response = await fetch("/api/gmail/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId, type, subject, body })
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || "Delivery of campaign email failed over Gmail.");
    }
    await loadWorkspaceData();
    return response.json();
  };

  // Start campaign sequence
  const handleStartCampaign = async (leadId: string) => {
    const response = await fetch("/api/campaigns/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId })
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || "Failed starting campaign.");
    }
    await loadWorkspaceData();
    return response.json();
  };

  // Pause campaign sequence
  const handlePauseCampaign = async (leadId: string) => {
    const response = await fetch("/api/campaigns/pause", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId })
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || "Failed pausing campaign.");
    }
    await loadWorkspaceData();
    return response.json();
  };

  // Resume campaign sequence
  const handleResumeCampaign = async (leadId: string) => {
    const response = await fetch("/api/campaigns/resume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId })
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || "Failed resuming campaign.");
    }
    await loadWorkspaceData();
    return response.json();
  };

  // Stop campaign sequence
  const handleStopCampaign = async (leadId: string) => {
    const response = await fetch("/api/campaigns/stop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId })
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || "Failed stopping campaign.");
    }
    await loadWorkspaceData();
    return response.json();
  };

  // Edit draft stage email attributes
  const handleEditEmail = async (leadId: string, stage: string, subject: string, body: string) => {
    const response = await fetch("/api/campaigns/edit-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId, stage, subject, body })
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || "Failed saving email edits.");
    }
    await loadWorkspaceData();
    return response.json();
  };

  // Regenerate individual email stage
  const handleRegenerateStage = async (leadId: string, stage: string, customGoal?: string, serviceDesc?: string) => {
    const response = await fetch("/api/campaigns/regenerate-stage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId, stage, outreachGoal: customGoal, customServiceDescription: serviceDesc })
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || "Failed regenerating email stage.");
    }
    await loadWorkspaceData();
    return response.json();
  };

  // Trigger campaign scheduler manual scan
  const handleTriggerScheduler = async () => {
    const response = await fetch("/api/campaigns/trigger-scheduler", { method: "POST" });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || "Failed triggering scheduler scan.");
    }
    await loadWorkspaceData();
    return response.json();
  };

  // Save General AI Copywriting settings
  const handleSaveSettings = async (settings: AISettings) => {
    const response = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings)
    });
    if (!response.ok) {
      throw new Error("Pre-saving target settings failed.");
    }
    return response.json();
  };

  // Inbox monitoring simulated checks
  const handleCheckInbox = async () => {
    const res = await fetch("/api/inbox/check", { method: "POST" });
    if (!res.ok) throw new Error("Inbox monitoring scan failed.");
    const data = await res.json();
    
    // Register details in transient memory
    if (data && data.newReply) {
      setReplies(prev => [data.newReply, ...prev]);
    }
    await loadWorkspaceData();
    return data;
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#FAF6F2]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={36} className="animate-spin text-[#FF6B35]" />
          <span className="text-xs text-[#7A6B5F] font-semibold uppercase tracking-wider">Synchronizing Workspace...</span>
        </div>
      </div>
    );
  }

  // Redirect to material Auth screen if auth session not active
  if (!user) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div id="leadflow-shell" className="flex h-screen w-full bg-[#FAF6F2] overflow-hidden">
      {/* SaaS side navigation bar */}
      <Sidebar 
        user={user} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout} 
      />

      {/* Primary content router */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {activeTab === "dashboard" && (
          <DashboardView 
            leads={leads} 
            campaigns={campaigns} 
            replies={replies} 
            onCheckInbox={handleCheckInbox}
          />
        )}

        {activeTab === "leads" && (
          <LeadsView 
            leads={leads} 
            onImportLeads={handleImportLeads}
            onAnalyzeLead={handleAnalyzeLead}
            onBulkDeleteLeads={handleBulkDeleteLeads}
            onSyncSheet={handleSyncSheet}
          />
        )}

        {activeTab === "campaign" && (
          <CampaignView 
            leads={leads}
            onGenerateCampaign={handleGenerateCampaign}
            onSyncDoc={handleSyncDoc}
            onSendEmail={handleSendEmail}
            onStartCampaign={handleStartCampaign}
            onPauseCampaign={handlePauseCampaign}
            onResumeCampaign={handleResumeCampaign}
            onStopCampaign={handleStopCampaign}
            onEditEmail={handleEditEmail}
            onRegenerateStage={handleRegenerateStage}
            onTriggerScheduler={handleTriggerScheduler}
          />
        )}

        {activeTab === "sheets" && (
          <SheetsView 
            leads={leads}
            campaigns={campaigns}
            onImportLeads={handleImportLeads}
          />
        )}

        {activeTab === "docs" && (
          <DocsView />
        )}

        {activeTab === "gmail" && (
          <GmailView 
            leads={leads}
            replies={replies}
            onCheckInbox={handleCheckInbox}
          />
        )}

        {activeTab === "calendar" && (
          <CalendarView 
            leads={leads}
            onLeadStatusChange={loadWorkspaceData}
          />
        )}

        {activeTab === "settings" && (
          <SettingsView 
            onSaveSettings={handleSaveSettings}
          />
        )}
      </main>
    </div>
  );
}
