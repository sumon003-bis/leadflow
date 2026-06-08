import React, { useState } from "react";
import { 
  Mail, 
  Sparkles, 
  FileSpreadsheet, 
  FileText, 
  HardDrive, 
  Shield, 
  Play, 
  X, 
  Clock, 
  Zap,
  ArrowRight,
  Database,
  CheckCircle,
  Eye
} from "lucide-react";

interface LoginViewProps {
  onLoginSuccess: (token: string, profile: any) => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDemo, setShowDemo] = useState(false);
  const [demoStep, setDemoStep] = useState(0);

  const handleOAuthLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/auth/url?origin=${encodeURIComponent(window.location.origin)}`);
      if (!response.ok) throw new Error("Failed to retrieve Google Auth Endpoint");
      
      const { url } = await response.json();
      
      const authWindow = window.open(url, "oauth_popup", "width=600,height=700");
      
      if (!authWindow) {
        throw new Error("Popup blocked! Please permit screen popups to authenticate.");
      }

      const handleMessage = async (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        
        if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
          window.removeEventListener("message", handleMessage);
          
          const userRes = await fetch("/api/user");
          if (userRes.ok) {
            const profile = await userRes.json();
            onLoginSuccess(event.data.token || "mock_token", profile);
          } else {
            setError("Failed to register profile session.");
          }
        }
      };

      window.addEventListener("message", handleMessage);
    } catch (err: any) {
      console.error("Auth initialization failed: ", err);
      setError(err.message || "Could not launch Google authentication popup.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoClick = () => {
    setShowDemo(true);
    setDemoStep(0);
  };

  return (
    <div id="landing-container" className="min-h-screen w-full bg-[#FAF6F2] font-sans overflow-x-hidden flex flex-col justify-between">
      
      {/* Navigation Header bar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-[#E7D6C8]/40">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#FF6B35] flex items-center justify-center text-white font-bold text-lg shadow-sm">
            L
          </div>
          <span className="text-lg font-bold tracking-tight text-[#1E1007]">LeadFlow AI</span>
        </div>
        
        <div className="hidden sm:flex items-center gap-6">
          <span className="text-xs text-[#7A6B5F] font-medium">Automatic Drive Scan</span>
          <span className="text-xs text-[#7A6B5F] font-medium">Continuous Sync</span>
          <button 
            onClick={handleOAuthLogin}
            disabled={loading}
            className="px-4 py-2 bg-[#1E1007] text-[#FAF6F2] hover:bg-[#1E1007]/90 text-xs font-bold rounded-xl transition-all shadow-sm"
          >
            {loading ? "Connecting..." : "OAuth Gateway"}
          </button>
        </div>
      </header>

      {/* Main landing layout */}
      <main className="w-full max-w-5xl mx-auto px-6 py-12 md:py-20 flex flex-col items-center text-center gap-10">
        
        {/* Intro Badge */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#FF6B35]/11 text-[#FF6B35] rounded-full text-xs font-bold uppercase tracking-wider animate-pulse">
          <Sparkles size={13} />
          <span>No Form Signup Required</span>
        </div>

        {/* Hero Section */}
        <div className="flex flex-col gap-4 max-w-3xl">
          <h1 className="text-4xl md:text-6xl font-extrabold text-[#1E1007] leading-tight tracking-tight">
            AI-Powered Lead Outreach Platform
          </h1>
          <p className="text-[#5C4D43] text-sm md:text-lg max-w-xl mx-auto mt-2 leading-relaxed">
            Connect your Google Account and start sending personalized outreach campaigns in under 60 seconds.
          </p>
        </div>

        {/* Interactive Actions Grid */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center w-full max-w-md mt-2">
          {/* Continue with Google Action */}
          <button
            id="btn-google-sign-in"
            disabled={loading}
            onClick={handleOAuthLogin}
            className="w-full sm:w-auto px-7 py-4 bg-[#FF6B35] hover:bg-[#FF6B35]/95 text-white font-bold text-sm rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-98 flex items-center justify-center gap-3 shrink-0"
          >
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 flex-shrink-0 bg-white p-1 rounded-md">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Watch Demo Action */}
          <button
            onClick={handleQuickDemoClick}
            className="w-full sm:w-auto px-7 py-4 bg-white border border-[#E7D6C8] hover:bg-[#FAF6F2] hover:border-[#FF6B35]/55 text-[#1E1007] font-semibold text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 hover:shadow-md"
          >
            <Play size={15} className="text-[#FF6B35] fill-current" />
            <span>Watch Demo</span>
          </button>
        </div>

        {/* Minimal Setup Promises info block */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-12 mt-4 text-[13px] text-[#7A6B5F]">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B35]" />
            <span>No signup form required</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B35]" />
            <span>No manual configuration required</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B35]" />
            <span>Secure OAuth encryption</span>
          </div>
        </div>

        {error && (
          <div className="w-full max-w-md p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-2xl">
            {error}
          </div>
        )}

        {/* Dynamic visual preview bento mockup container */}
        <div className="w-full bg-white border border-[#E7D6C8] rounded-3xl p-4 md:p-6 shadow-xl relative overflow-hidden mt-8 max-w-4xl">
          <div className="flex items-center justify-start gap-1.5 border-b border-[#FAF6F2] pb-3 mb-4 shrink-0">
            <div className="w-3 h-3 rounded-full bg-red-400"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
            <div className="w-3 h-3 rounded-full bg-green-400"></div>
            <span className="text-[10px] text-[#A69588] font-semibold ml-2 font-mono">https://leadflow.ai/overview_dashboard</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
            <div className="bg-[#FAF6F2] p-4 rounded-2xl flex flex-col gap-1.5 border border-[#E7D6C8]/40">
              <span className="text-[10px] font-bold text-[#FF6B35] uppercase tracking-wider">Step 1: Discover</span>
              <h4 className="text-xs font-bold text-[#1E1007]">Scan Google Drive</h4>
              <p className="text-[11px] text-[#7A6B5F]">Find and map spreadsheets containing prospect contacts in real time.</p>
            </div>
            <div className="bg-[#FAF6F2] p-4 rounded-2xl flex flex-col gap-1.5 border border-[#E7D6C8]/40">
              <span className="text-[10px] font-bold text-[#FF6B35] uppercase tracking-wider">Step 2: AI Generate</span>
              <h4 className="text-xs font-bold text-[#1E1007]">Auto Email Sequences</h4>
              <p className="text-[11px] text-[#7A6B5F]">Gemini builds hyper-personalized 4-stage followups instantly for lead columns.</p>
            </div>
            <div className="bg-[#FAF6F2] p-4 rounded-2xl flex flex-col gap-1.5 border border-[#E7D6C8]/40">
              <span className="text-[10px] font-bold text-[#FF6B35] uppercase tracking-wider">Step 3: Auto Send</span>
              <h4 className="text-xs font-bold text-[#1E1007]">Gmail Delivery Command</h4>
              <p className="text-[11px] text-[#7A6B5F]">Send first sequences on launch and auto-schedule follow-ups at 3, 7, and 14 days.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Modern interactive watch demo overlay modal */}
      {showDemo && (
        <div className="fixed inset-0 bg-[#1E1007]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E7D6C8] rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative flex flex-col">
            
            {/* Modal Closer */}
            <button 
              onClick={() => setShowDemo(false)}
              className="absolute top-4 right-4 p-2 hover:bg-[#FAF6F2] rounded-full text-[#7A6B5F] hover:text-[#1E1007] transition-all z-10"
            >
              <X size={18} />
            </button>

            <div className="p-6 md:p-8 flex flex-col gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF6B35]">Platform Demonstration</span>
                <h3 className="text-lg font-bold text-[#1E1007]">LeadFlow AI Zero-Setup Sequence Workflow</h3>
                <p className="text-xs text-[#7A6B5F]">Experience how LeadFlow converts rows into personal campaigns in 3 screens.</p>
              </div>

              {/* Demo progress bar */}
              <div className="flex gap-1.5 w-full bg-[#FAF6F2] p-1 rounded-xl border border-[#E7D6C8]/30">
                {["1. Google One-Click", "2. Auto Data Mapping", "3. AI Email Creator"].map((step, idx) => (
                  <button
                    key={idx}
                    onClick={() => setDemoStep(idx)}
                    className={`flex-1 text-[10px] font-bold uppercase tracking-wider py-1.5 rounded-lg transition-all ${
                      demoStep === idx ? "bg-[#FF6B35] text-white shadow-sm" : "hover:bg-[#FAF6F2] text-[#7A6B5F]"
                    }`}
                  >
                    {step}
                  </button>
                ))}
              </div>

              {/* Step Display Area inside watch demo simulator */}
              <div className="bg-[#FAF6F2] border border-[#E7D6C8]/60 p-5 rounded-2xl min-h-[220px] flex flex-col justify-between">
                {demoStep === 0 && (
                  <div className="flex flex-col gap-3 animate-fadeIn">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#FF6B35]">
                      <Shield size={14} /> One-Click Google Authentication Flow
                    </div>
                    <p className="text-xs text-[#5C4D43] leading-relaxed">
                      Simply log in with your primary Google GSuite identity. LeadFlow safely links with necessary APIs to find leads, write proposals, deliver sequences, and book meetings. No separate passwords, signup profiles, or API settings to configure.
                    </p>
                    <div className="p-3 bg-white border border-[#E7D6C8]/40 rounded-xl flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1.5 font-bold text-[#1E1007]">
                        <CheckCircle size={13} className="text-green-600" />
                        <span>Connected to sumon08009@gmail.com</span>
                      </div>
                      <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-semibold">Ready</span>
                    </div>
                  </div>
                )}

                {demoStep === 1 && (
                  <div className="flex flex-col gap-3 animate-fadeIn">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#FF6B35]">
                      <Database size={14} /> Zero Mapping Column Detection
                    </div>
                    <p className="text-xs text-[#5C4D43] leading-relaxed">
                      LeadFlow scans drive folders automatically to find Google Sheets. Our auto-mapping parser automatically extracts critical lead elements like <b>Name</b>, <b>Company</b>, <b>Industry</b>, <b>Email</b>, and <b>Notes</b> with no coordinate alignment required.
                    </p>
                    <div className="grid grid-cols-3 gap-2 bg-white p-3 border border-[#E7D6C8]/30 rounded-xl text-[9px] font-mono">
                      <div className="flex flex-col border-r border-[#FAF6F2]"><span className="text-[#A69588]">Sarah</span><span className="font-bold text-green-700">✓ Name Column</span></div>
                      <div className="flex flex-col border-r border-[#FAF6F2]"><span className="text-[#A69588]">sarah@scribe.io</span><span className="font-bold text-green-700">✓ Email Column</span></div>
                      <div className="flex flex-col"><span className="text-[#A69588]">ScribeSync AI</span><span className="font-bold text-green-700">✓ Company Column</span></div>
                    </div>
                  </div>
                )}

                {demoStep === 2 && (
                  <div className="flex flex-col gap-3 animate-fadeIn">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#FF6B35]">
                      <Sparkles size={14} /> Automatic 4-Stage Email Sequences
                    </div>
                    <p className="text-xs text-[#5C4D43] leading-relaxed">
                      Our Gemini agent reads lead notes and custom pitches to output: <b className="text-[#FF6B35]">Email 1 (Intro)</b>, <b className="text-blue-500">Day 3 Followup</b>, <b className="text-indigo-500">Day 7 Followup</b>, and <b className="text-purple-500">Day 14 Call-to-Action</b> instantly.
                    </p>
                    <div className="bg-white p-3 border border-[#E7D6C8]/30 rounded-xl text-[10px]">
                      <span className="font-bold text-[#1E1007]">Subject:</span> Redesign audit for Stoic Growth Systems
                      <p className="text-stone-500 line-clamp-2 mt-1">"Hi Marcus, I reviewed Stoic Growth landing templates and found outstanding opportunity to 10x conversions..."</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-[#E7D6C8]/30 pt-3 mt-3">
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className={`w-2 h-2 rounded-full ${demoStep === i ? "bg-[#FF6B35]" : "bg-[#E7D6C8]"}`} />
                    ))}
                  </div>

                  <div className="flex gap-2">
                    {demoStep > 0 && (
                      <button 
                        onClick={() => setDemoStep(demoStep - 1)}
                        className="px-3 py-1 bg-white border border-[#E7D6C8] rounded-lg text-xs font-semibold text-[#1E1007]"
                      >
                        Prev
                      </button>
                    )}
                    {demoStep < 2 ? (
                      <button 
                        onClick={() => setDemoStep(demoStep + 1)}
                        className="px-3.5 py-1 bg-[#1E1007] text-[#FAF6F2] hover:bg-[#1E1007]/90 rounded-lg text-xs font-bold"
                      >
                        Next Step
                      </button>
                    ) : (
                      <button 
                        onClick={() => { setShowDemo(false); handleOAuthLogin(); }}
                        className="px-4 py-1 bg-[#FF6B35] text-white hover:bg-[#FF6B35]/95 rounded-lg text-xs font-bold flex items-center gap-1 shadow"
                      >
                        <span>Start Launching Now</span>
                        <Zap size={11} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer information bar */}
      <footer className="w-full text-center py-6 border-t border-[#E7D6C8]/40 text-xs text-[#A69588]">
        <span>© 2026 LeadFlow AI. All mock and connected cloud services protected by standard secure Google API Scopes.</span>
      </footer>
    </div>
  );
}
