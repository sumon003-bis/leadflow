import React from "react";
import { 
  Settings, 
  Save, 
  Sparkles, 
  CheckCircle, 
  RotateCcw, 
  AlertTriangle, 
  Flame, 
  Mail, 
  Activity, 
  Send, 
  RefreshCw, 
  ShieldCheck, 
  CheckCircle2, 
  Inbox 
} from "lucide-react";
import { AISettings } from "../types";

interface SettingsViewProps {
  onSaveSettings: (settings: AISettings) => Promise<any>;
}

export default function SettingsView({ onSaveSettings }: SettingsViewProps) {
  const [businessDescription, setBusinessDescription] = React.useState("");
  const [servicesOffered, setServicesOffered] = React.useState("");
  const [websiteUrl, setWebsiteUrl] = React.useState("");
  const [toneOfVoice, setToneOfVoice] = React.useState<"Professional" | "Friendly" | "Formal" | "Direct">("Professional");

  // Email Warmup State
  const [warmupEnabled, setWarmupEnabled] = React.useState(false);
  const [warmupFrequency, setWarmupFrequency] = React.useState<"Low" | "Medium" | "High">("Low");
  const [warmupLogs, setWarmupLogs] = React.useState<any[]>([]);
  const [logsLoading, setLogsLoading] = React.useState(true);
  const [triggeringWarmup, setTriggeringWarmup] = React.useState(false);

  const [saving, setSaving] = React.useState(false);
  const [savedSuccess, setSavedSuccess] = React.useState(false);

  // Fetch core and warmup parameters
  const loadAllSettings = () => {
    // 1. Core Profile
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data) {
          setBusinessDescription(data.business_description || "");
          setServicesOffered(data.services_offered || "");
          setWebsiteUrl(data.website_url || "");
          setToneOfVoice(data.tone_of_voice || "Professional");
          setWarmupEnabled(!!data.warmup_enabled);
          setWarmupFrequency(data.warmup_frequency || "Low");
        }
      })
      .catch((err) => console.error("Error loaded settings", err));

    // 2. Warmup Logs
    setLogsLoading(true);
    fetch("/api/settings/warmup/logs")
      .then((res) => res.json())
      .then((data) => {
        if (data) {
          setWarmupLogs(data.logs || []);
        }
      })
      .catch((err) => console.error("Error loaded warmup logs", err))
      .finally(() => setLogsLoading(false));
  };

  React.useEffect(() => {
    loadAllSettings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);
    try {
      await onSaveSettings({
        business_description: businessDescription,
        services_offered: servicesOffered,
        website_url: websiteUrl,
        tone_of_voice: toneOfVoice,
        warmup_enabled: warmupEnabled,
        warmup_frequency: warmupFrequency,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (err: any) {
      alert("Settings preservation failed: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleWarmup = async (checked: boolean) => {
    setWarmupEnabled(checked);
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_description: businessDescription,
          services_offered: servicesOffered,
          website_url: websiteUrl,
          tone_of_voice: toneOfVoice,
          warmup_enabled: checked,
          warmup_frequency: warmupFrequency
        })
      });
      if (res.ok) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 2000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleFrequencyChange = async (freq: "Low" | "Medium" | "High") => {
    setWarmupFrequency(freq);
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_description: businessDescription,
          services_offered: servicesOffered,
          website_url: websiteUrl,
          tone_of_voice: toneOfVoice,
          warmup_enabled: warmupEnabled,
          warmup_frequency: freq
        })
      });
      if (res.ok) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 2000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleTriggerManualWarmup = async () => {
    setTriggeringWarmup(true);
    try {
      const res = await fetch("/api/settings/warmup/trigger", {
        method: "POST"
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.logs) {
          setWarmupLogs(data.logs);
        }
      }
    } catch (e) {
      console.error("Failed triggering warmup sweep", e);
    } finally {
      setTriggeringWarmup(false);
    }
  };

  const resetToExample = () => {
    setBusinessDescription("Premium software design studio optimizing digital websites, search performance, custom SaaS engines, and product interfaces.");
    setServicesOffered("Web design, development, SEO, PPC, and eCommerce solutions");
    setWebsiteUrl("https://leadflow-studio.io");
    setToneOfVoice("Friendly");
  };

  // Compute stats metrics
  const totalSentWarmups = warmupLogs.length;
  const outboundCount = warmupLogs.filter(l => l.type === "Outbound").length;
  const avgScore = totalSentWarmups > 0 
    ? Math.round(warmupLogs.reduce((acc, current) => acc + parseFloat(current.score), 0) / totalSentWarmups) + "%"
    : "100%";

  return (
    <div id="settings-viewport" className="p-8 flex flex-col gap-6 max-h-screen overflow-y-auto w-full max-w-5xl">
      <div className="bg-white p-6 rounded-2xl border border-[#E7D6C8] shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#1E1007] tracking-tight flex items-center gap-2">
            <Settings size={22} className="text-[#FF6B35]" /> System Parameters & Deliverability
          </h1>
          <p className="text-xs text-[#7A6B5F] mt-1">
            Configure default copywriting models, corporate properties, and manage automated email warmup cycles.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={resetToExample}
            className="px-3 py-1.5 border border-[#E7D6C8] hover:bg-[#FAF6F2] text-[11px] font-semibold text-[#7A6B5F] hover:text-[#1E1007] rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw size={13} />
            <span>Load Profile Sample</span>
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-3">
          <CheckCircle size={15} className="text-emerald-600 animate-bounce" />
          <span className="font-medium">System configuration successfully synchronized and persisted!</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Core Profile Form */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-[#E7D6C8] overflow-hidden shadow-sm p-6 flex flex-col gap-5">
            <div className="border-b border-[#FAF6F2] pb-3 -mt-1 flex items-center gap-2">
              <Sparkles size={16} className="text-[#FF6B35]" />
              <h2 className="text-sm font-bold text-[#1E1007]">Gemini System Context</h2>
            </div>

            {/* Business profile */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#1E1007]">Company Value Proposition Target</label>
              <textarea
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
                rows={4}
                placeholder="E.g., We are an award-winning creative design agency building high performing responsive Webflows..."
                className="p-3 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl outline-none text-[#1E1007] focus:border-[#FF6B35]/50 font-sans resize-none leading-relaxed"
                required
              />
              <p className="text-[9px] text-[#7A6B5F]">
                Summarize company focus so Gemini naturally targets appropriate pain-points in campaigns.
              </p>
            </div>

            {/* Services fields */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#1E1007]">Offerings Catalog List</label>
              <input
                type="text"
                value={servicesOffered}
                onChange={(e) => setServicesOffered(e.target.value)}
                placeholder="E.g., Web design, responsive development, SEO campaigns"
                className="p-3 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl outline-none text-[#1E1007] focus:border-[#FF6B35]/50"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* URL profile */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#1E1007]">Primary Domain URL</label>
                <input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://example-studio.co"
                  className="p-3 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl outline-none text-[#1E1007] focus:border-[#FF6B35]/50"
                  required
                />
              </div>

              {/* Persona Tone selectors */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#1E1007]">Outreach Persona Tone</label>
                <select
                  value={toneOfVoice}
                  onChange={(e) => setToneOfVoice(e.target.value as any)}
                  className="p-3 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl outline-none text-[#1E1007] focus:border-[#FF6B35]/50"
                >
                  <option value="Professional">Professional (Polished standard)</option>
                  <option value="Friendly">Friendly (Warm & conversational)</option>
                  <option value="Formal">Formal (Conservative hierarchy)</option>
                  <option value="Direct">Direct (Outcomes-focused pitches)</option>
                </select>
              </div>
            </div>

            {/* Form controls */}
            <div className="flex justify-end items-center border-t border-[#FAF6F2] pt-4 mt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 bg-[#FF6B35] hover:bg-[#FF6B35]/95 text-white shadow-sm hover:shadow font-bold text-xs rounded-xl flex items-center gap-2 transition-all disabled:opacity-50"
              >
                {saving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
                <span>{saving ? "Syncing Workspace..." : "Save Copywriting Prompts"}</span>
              </button>
            </div>
          </form>

          {/* Alert Callout for security */}
          <div className="p-4 bg-[#FAF6F2] border border-[#E7D6C8]/70 rounded-xl flex items-start gap-3">
            <ShieldCheck size={18} className="text-[#FF6B35] mt-0.5 shrink-0" />
            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold text-[#1E1007]">Server-Side Verification Shielded</span>
              <p className="text-[10px] text-[#7A6B5F] leading-relaxed">
                Tokens, private credentials, and delivery algorithms are ran within Sandboxed server runtimes. Gemini API keys are never exposed back to client responses.
              </p>
            </div>
          </div>
        </div>

        {/* Email Warmup Control Panel */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white rounded-2xl border border-[#E7D6C8] shadow-sm p-6 flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-[#FAF6F2] pb-3">
              <div className="flex items-center gap-2">
                <Flame size={18} className={`${warmupEnabled ? "text-[#FF6B35] animate-pulse" : "text-gray-400"}`} />
                <h2 className="text-sm font-bold text-[#1E1007]">Email Warmup Engine</h2>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={warmupEnabled}
                  onChange={(e) => handleToggleWarmup(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#FF6B35]"></div>
              </label>
            </div>

            <p className="text-[11px] text-[#7A6B5F] leading-relaxed">
              Maintains high delivery status by generating and dispatching low-frequency, peer-to-peer synthetic test-pattern conversational threads to validation servers.
            </p>

            <div className="p-3.5 bg-neutral-50 rounded-xl flex items-center justify-between border border-[#E7D6C8]/60">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-[#1E1007] uppercase">Warmup Pace/Frequency</span>
                <span className="text-[10px] text-[#7A6B5F]">Daily message simulation guidelines</span>
              </div>
              <div className="flex gap-1.5">
                {(["Low", "Medium", "High"] as const).map((freq) => (
                  <button
                    key={freq}
                    type="button"
                    onClick={() => handleFrequencyChange(freq)}
                    className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition-all ${
                      warmupFrequency === freq
                        ? "bg-[#FF6B35] text-white border-[#FF6B35]"
                        : "bg-white border-[#E7D6C8] text-[#7A6B5F] hover:bg-[#FAF6F2]"
                    }`}
                  >
                    {freq}
                  </button>
                ))}
              </div>
            </div>

            {/* Warmup Status Widgets */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-[#FAF6F2] p-3 rounded-xl border border-[#E7D6C8]/40 flex flex-col gap-1 items-center justify-center text-center">
                <Activity size={14} className="text-[#FF6B35]" />
                <span className="text-[9px] font-bold text-[#1E1007] uppercase tracking-wide">Reputation</span>
                <span className="text-[13px] font-bold text-[#1E1007]">{avgScore}</span>
              </div>
              <div className="bg-[#FAF6F2] p-3 rounded-xl border border-[#E7D6C8]/40 flex flex-col gap-1 items-center justify-center text-center">
                <Send size={14} className="text-[#FF6B35]" />
                <span className="text-[9px] font-bold text-[#1E1007] uppercase tracking-wide">Sent Seeds</span>
                <span className="text-[13px] font-bold text-[#1E1007]">{totalSentWarmups}</span>
              </div>
              <div className="bg-[#FAF6F2] p-3 rounded-xl border border-[#E7D6C8]/40 flex flex-col gap-1 items-center justify-center text-center">
                <Inbox size={14} className="text-[#FF6B35]" />
                <span className="text-[9px] font-bold text-[#1E1007] uppercase tracking-wide">Inbound Repl</span>
                <span className="text-[13px] font-bold text-[#1E1007]">
                  {totalSentWarmups > 0 ? Math.round(((totalSentWarmups - outboundCount) / totalSentWarmups) * 100) + "%" : "33%"}
                </span>
              </div>
            </div>

            {/* Trigger Button */}
            <div className="flex gap-2">
              <button
                type="button"
                disabled={triggeringWarmup || !warmupEnabled}
                onClick={handleTriggerManualWarmup}
                className="w-full py-2 bg-neutral-900 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-neutral-800 transition-all disabled:opacity-50"
              >
                {triggeringWarmup ? (
                  <>
                    <RefreshCw size={13} className="animate-spin" />
                    <span>Dispatched seed email...</span>
                  </>
                ) : (
                  <>
                    <Send size={13} />
                    <span>Trigger Immediate Warmup Dispatches</span>
                  </>
                )}
              </button>
            </div>

            {/* Test patterns Logs */}
            <div className="flex flex-col gap-2 mt-2">
              <div className="flex justify-between items-center mr-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#1E1007]">Deliverability Audit History</span>
                {logsLoading && <span className="text-[9px] text-[#7A6B5F] animate-pulse">refreshing logs...</span>}
              </div>

              <div className="border border-[#E7D6C8]/70 rounded-xl overflow-hidden max-h-[220px] overflow-y-auto">
                {warmupLogs.length === 0 ? (
                  <div className="p-6 text-center text-[11px] text-[#7A6B5F]">
                    No warmup history logs yet. Enable warmup or dispatch a sequence manually.
                  </div>
                ) : (
                  <div className="flex flex-col divide-y divide-[#FAF6F2]">
                    {warmupLogs.map((log) => (
                      <div key={log.id} className="p-3 text-[11px] flex flex-col gap-1 hover:bg-[#FAF6F2]/30 transition-colors">
                        <div className="flex justify-between items-start">
                          <span className="font-semibold text-gray-800 truncate max-w-[170px]" title={log.recipient}>
                            {log.recipient}
                          </span>
                          <span className={`px-1.5 py-0.5 text-[8px] font-bold uppercase rounded ${
                            log.type.startsWith("Inbound")
                              ? "bg-indigo-50 text-indigo-700 border border-indigo-100"
                              : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                          }`}>
                            {log.type}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#7A6B5F] truncate italic">
                          {log.subject}
                        </p>
                        <div className="flex justify-between items-center text-[9px] text-[#7A6B5F] mt-1">
                          <div className="flex items-center gap-1 text-emerald-600 font-medium">
                            <CheckCircle2 size={10} />
                            <span>{log.placement} ({log.score})</span>
                          </div>
                          <span>
                            {new Date(log.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
