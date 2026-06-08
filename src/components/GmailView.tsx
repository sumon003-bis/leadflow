import React, { useState } from "react";
import {
  Mail,
  RefreshCw,
  Send,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  TrendingUp,
  Inbox,
  Sparkles,
  MessageSquare
} from "lucide-react";

interface Reply {
  id: string;
  lead_id: string;
  sentiment: "positive" | "neutral" | "negative";
  message: string;
  received_at: string;
  subject: string;
}

interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  status: string;
  reply_status?: string;
  emails?: {
    email1: { subject: string; body: string };
    followUp1?: { subject: string; body: string };
    followUp2?: { subject: string; body: string };
  };
}

interface GmailViewProps {
  leads: Lead[];
  replies: Reply[];
  onCheckInbox: () => Promise<any>;
}

export default function GmailView({ leads, replies, onCheckInbox }: GmailViewProps) {
  const [polling, setPolling] = useState(false);
  const [inboxStatus, setInboxStatus] = useState<string | null>(null);

  const handlePollInboxValue = async () => {
    setPolling(true);
    setInboxStatus(null);
    try {
      const data = await onCheckInbox();
      if (data && data.newReply) {
        setInboxStatus(`Success! New reply located from ${data.affectedLead}. Category: ${data.newReply.sentiment.toUpperCase()}`);
        // Dispatch sound or window event for global synchronization
        window.dispatchEvent(new Event("crm_data_sync"));
      } else {
        setInboxStatus("Checked Inbox loop: No new replies detected.");
      }
    } catch (e: any) {
      setInboxStatus("Gmail Scan Failed: " + e.message);
    } finally {
      setPolling(false);
    }
  };

  // Compute mail telemetry metrics
  const totalLeadsCount = leads.length;
  const contactedLeads = leads.filter(l => l.status !== "New");
  const emailsSentCount = contactedLeads.length; 
  const repliedCount = replies.length;
  const replyRatePercent = emailsSentCount > 0 ? Math.round((repliedCount / emailsSentCount) * 100) : 0;
  const warmRatio = replies.filter(r => r.sentiment === "positive").length;
  const deliveryRate = contactedLeads.length > 0 ? 100 : 0; // standard mock high fidelity

  return (
    <div id="gmail-viewport" className="p-8 flex flex-col gap-6 max-h-screen overflow-y-auto w-full">
      {/* Upper Brand Section */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-[#E7D6C8] shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-[#1E1007] tracking-tight">Gmail Delivery Engine</h1>
          <p className="text-xs text-[#7A6B5F] mt-1">
            Browse active auto-outreach messaging loops, inspect incoming replies over custom scopes, and run manual inbox monitoring cycles.
          </p>
        </div>
        
        <button
          onClick={handlePollInboxValue}
          disabled={polling}
          className="flex items-center gap-2 px-4 py-2 bg-[#FF6B35] hover:bg-[#FF6B35]/95 text-white font-medium text-xs rounded-xl shadow-sm hover:shadow transition-all disabled:opacity-50"
        >
          {polling ? <Loader2 size={13} className="animate-spin text-white" /> : <RefreshCw size={13} />}
          <span>Check Mailbox Loop</span>
        </button>
      </div>

      {inboxStatus && (
        <div className="p-4 bg-orange-50 border border-[#E7D6C8] rounded-xl text-xs text-[#1E1007] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Inbox size={14} className="text-[#FF6B35]" />
            <span>{inboxStatus}</span>
          </div>
          <button onClick={() => setInboxStatus(null)} className="text-[#FF6B35] font-semibold hover:underline">Dismiss</button>
        </div>
      )}

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E7D6C8] flex flex-col gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Send size={15} />
          </div>
          <span className="text-[10px] uppercase font-semibold text-[#7A6B5F] tracking-wide">Gmail Deliveries</span>
          <span className="text-2xl font-bold text-[#1E1007] font-sans">{emailsSentCount}</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E7D6C8] flex flex-col gap-2">
          <div className="w-8 h-8 rounded-lg bg-orange-50 text-[#FF6B35] flex items-center justify-center">
            <MessageSquare size={15} />
          </div>
          <span className="text-[10px] uppercase font-semibold text-[#7A6B5F] tracking-wide">Inbox Replies</span>
          <span className="text-2xl font-bold text-[#1E1007] font-sans">{repliedCount}</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E7D6C8] flex flex-col gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <TrendingUp size={15} />
          </div>
          <span className="text-[10px] uppercase font-semibold text-[#7A6B5F] tracking-wide">Reply Yield</span>
          <span className="text-2xl font-bold text-[#1E1007] font-sans">{replyRatePercent}%</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E7D6C8] flex flex-col gap-2">
          <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
            <Sparkles size={15} />
          </div>
          <span className="text-[10px] uppercase font-semibold text-[#7A6B5F] tracking-wide">Warm Leads Captured</span>
          <span className="text-2xl font-bold text-[#1E1007] font-sans">{warmRatio}</span>
        </div>
      </div>

      {/* Main Mail Logs Grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Reply Logs List */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E7D6C8] p-6 flex flex-col gap-4 shadow-sm">
          <div className="flex justify-between items-center border-b border-[#FAF6F2] pb-3">
            <h2 className="text-xs font-bold text-[#1E1007] uppercase tracking-wide">Conversational Inbox Logs</h2>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200/50">Gmail Connected</span>
          </div>

          <div className="flex flex-col gap-4 max-h-[440px] overflow-y-auto">
            {replies.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <Mail size={32} className="text-[#E7D6C8] mb-3" />
                <span className="text-xs font-semibold text-[#7A6B5F]">No replies captured yet</span>
                <p className="text-[11px] text-[#A69588] mt-1">Press <b>Check Mailbox Loop</b> to trigger active lead responses.</p>
              </div>
            ) : (
              replies.map((reply, index) => {
                const matchedLead = leads.find(l => l.id === reply.lead_id);
                const isPositive = reply.sentiment === "positive";
                const isNegative = reply.sentiment === "negative";
                
                return (
                  <div key={reply.id || index} className="p-4 bg-[#FAF6F2]/40 rounded-xl border border-[#E7D6C8]/60 flex flex-col gap-2.5 transition-all hover:bg-white">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs font-bold text-[#1E1007] block">{matchedLead ? matchedLead.name : "Lead Client"}</span>
                        <span className="text-[10px] text-[#7A6B5F] mt-0.5 font-mono block">@{matchedLead ? matchedLead.company : "Corporate"} • {matchedLead?.email}</span>
                      </div>
                      
                      <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                        isPositive ? "bg-green-50 text-green-700 border-green-250" :
                        isNegative ? "bg-rose-50 text-rose-700 border-rose-250" : "bg-blue-50 text-blue-700 border-blue-250"
                      }`}>
                        {reply.sentiment} sentiment
                      </span>
                    </div>

                    <div className="mt-1 border-l-2 border-[#E7D6C8] pl-2">
                      <span className="text-[10px] font-bold text-[#5C4D43] block mb-0.5">{reply.subject}</span>
                      <p className="text-xs text-[#5C4D43] italic leading-relaxed">
                        "{reply.message}"
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-[#A69588] mt-1 pt-2 border-t border-[#E7D6C8]/30">
                      <span>Received: {new Date(reply.received_at).toLocaleString()}</span>
                      <span className="font-semibold text-[#FF6B35] flex items-center gap-1">
                        <CheckCircle2 size={10} /> Auto-Paused remaining follow-ups
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Current Active Threads status info */}
        <div className="bg-white rounded-2xl border border-[#E7D6C8] p-6 shadow-sm flex flex-col gap-4">
          <h2 className="text-xs font-bold text-[#1E1007] uppercase tracking-wide">Cold Mail Threads</h2>
          <p className="text-[11px] text-[#7A6B5F] -mt-1 leading-relaxed">
            Ongoing personalized threads initiated by the LeadFlow system using connected Google account credentials.
          </p>

          <div className="flex flex-col gap-3 overflow-y-auto max-h-[380px]">
            {contactedLeads.length === 0 ? (
              <div className="py-12 text-center flex flex-col items-center">
                <Clock size={24} className="text-[#E7D6C8] mb-2" />
                <span className="text-xs font-medium text-[#7A6B5F]">No active mail threads</span>
              </div>
            ) : (
              contactedLeads.map((lead) => {
                const totalStages = lead.emails ? Object.keys(lead.emails).length : 0;
                return (
                  <div key={lead.id} className="p-3 bg-orange-50/20 border border-[#E7D6C8]/40 rounded-xl flex flex-col gap-1.5 transition-all hover:bg-orange-50/40">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-[#1E1007] truncate max-w-[130px]">{lead.name}</span>
                      <span className="text-[9px] uppercase font-bold text-[#FF6B35] bg-orange-50 px-1.5 py-0.5 rounded-full">{lead.status}</span>
                    </div>
                    <span className="text-[10px] text-[#7A6B5F] truncate">{lead.email}</span>
                    
                    <div className="flex justify-between items-center text-[9px] text-[#A69588] pt-1.5 border-t border-[#E7D6C8]/20 mt-1">
                      <span>{totalStages} Campaign Stages</span>
                      <span>Owner: sumon08009@gmail.com</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
