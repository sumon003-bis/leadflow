import React from "react";
import { 
  LayoutDashboard, 
  Users, 
  Sparkles, 
  Settings, 
  LogOut, 
  CheckCircle2, 
  Share2,
  FileSpreadsheet,
  FolderOpen,
  Mail,
  Calendar
} from "lucide-react";
import { UserProfile } from "../types";

interface SidebarProps {
  user: UserProfile | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

export default function Sidebar({ user, activeTab, setActiveTab, onLogout }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "leads", label: "Lead Management", icon: Users },
    { id: "campaign", label: "AI Outreach Maker", icon: Sparkles },
    { id: "sheets", label: "Google Sheets", icon: FileSpreadsheet },
    { id: "docs", label: "Google Drive Docs", icon: FolderOpen },
    { id: "gmail", label: "Gmail Delivery", icon: Mail },
    { id: "calendar", label: "Google Calendar", icon: Calendar },
    { id: "settings", label: "Agent Settings", icon: Settings },
  ];

  return (
    <div id="app-sidebar" className="w-64 h-screen bg-[#1E1007] text-white flex flex-col justify-between border-r border-[#1E1007]/20">
      <div className="p-6 flex flex-col">
        {/* Brand logo container */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 rounded-lg bg-[#FF6B35] flex items-center justify-center text-white font-black text-lg shadow-sm">
            L
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg tracking-tight leading-none text-white">LeadFlow AI</span>
            <span className="text-[10px] text-[#E7D6C8]/60 mt-1 uppercase tracking-widest font-semibold">Outreach Agent</span>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex flex-col gap-1.5">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive 
                    ? "bg-[#FF6B35] text-white shadow-md font-semibold" 
                    : "text-[#E7D6C8]/70 hover:text-white hover:bg-white/5"
                }`}
              >
                <IconComponent size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User profile bottom footer */}
      {user && (
        <div className="p-4 border-t border-white/10 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <img 
              src={user.avatar} 
              alt={user.name} 
              className="w-10 h-10 rounded-full border border-[#FF6B35]/50 object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="flex flex-col overflow-hidden">
              <span className="text-xs font-semibold text-white truncate">{user.name}</span>
              <span className="text-[10px] text-[#E7D6C8]/60 truncate">{user.email}</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#E7D6C8]/40 px-1 pt-1 border-t border-white/5">
            <div className="flex items-center gap-1 text-green-400 font-medium">
              <CheckCircle2 size={10} /> Live Workspace
            </div>
            <button 
              onClick={onLogout}
              className="text-[#E7D6C8]/55 hover:text-red-400 font-medium flex items-center gap-1 transition-colors"
            >
              <LogOut size={11} /> Exit
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
