import React from "react";
import { Users, Cpu, Leaf, LogOut, Settings, ShieldCheck } from "lucide-react";
import GlobalAiQuotaWidget from "./GlobalAiQuotaWidget";

interface UserProfile {
  name: string;
  role: string;
  email: string;
}

interface NavbarProps {
  activeTab: "crm" | "advisor";
  setActiveTab: (tab: "crm" | "advisor") => void;
  user: UserProfile;
  onLogout: () => void;
  onSettingsClick: () => void;
  showSettings: boolean;
  isAdmin: boolean;
}

export default function Navbar({ activeTab, setActiveTab, user, onLogout, onSettingsClick, showSettings, isAdmin }: NavbarProps) {
  // Get initials for profile badge
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="bg-emerald-950 text-white border-b border-emerald-900 sticky top-0 z-40 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          
          {/* Branding Logo */}
          <div className="flex items-center gap-2.5">
            <div className="bg-emerald-600 p-2 rounded-xl text-white shadow-md shadow-emerald-900/30">
              <Leaf className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold tracking-tight font-sans text-emerald-50">
                PREMIX
              </h1>
              <span className="text-[10px] text-emerald-400 font-bold block font-mono -mt-1 uppercase tracking-widest">
                Agro CRM & Advisor
              </span>
            </div>
          </div>

          {/* Navigation links */}
          <nav className="flex space-x-1 sm:space-x-2">
            <button
              id="tab-crm"
              onClick={() => setActiveTab("crm")}
              className={`flex items-center gap-2 text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 rounded-xl transition duration-200 cursor-pointer ${
                activeTab === "crm"
                  ? "bg-emerald-850 text-white border border-emerald-700/50 shadow-inner"
                  : "text-emerald-300 hover:text-white hover:bg-emerald-900/40"
              }`}
            >
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Clientes &</span> CRM
            </button>

            <button
              id="tab-advisor"
              onClick={() => setActiveTab("advisor")}
              className={`flex items-center gap-2 text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 rounded-xl transition duration-200 cursor-pointer ${
                activeTab === "advisor"
                  ? "bg-emerald-850 text-white border border-emerald-700/50 shadow-inner"
                  : "text-emerald-300 hover:text-white hover:bg-emerald-900/40"
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>Consultor IA</span>
            </button>
          </nav>

          {/* Compact Global AI Quota Widget */}
          <div className="hidden lg:block">
            <GlobalAiQuotaWidget compact />
          </div>

          {/* Admin Settings Button */}
          {isAdmin && (
            <button
              onClick={onSettingsClick}
              className={`p-2 sm:p-2.5 rounded-xl transition duration-200 cursor-pointer flex items-center gap-1.5 ${
                showSettings
                  ? "bg-emerald-800 text-white"
                  : "text-emerald-300 hover:text-white hover:bg-emerald-900/40"
              }`}
              title="Configurações da IA (NVIDIA NIM)"
            >
              <Settings className="w-4 h-4" />
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden sm:inline text-xs font-semibold">IA Config</span>
            </button>
          )}

          {/* User profile section */}
          <div className="flex items-center gap-2 border-l border-emerald-900 pl-3 sm:pl-4">
            <div className="hidden md:block text-right">
              <p className="text-xs font-bold text-emerald-50">{user.name}</p>
              <p className="text-[10px] text-emerald-400 font-medium">{user.role}</p>
            </div>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-800 border border-emerald-700 flex items-center justify-center font-bold text-xs text-emerald-100">
              {initials}
            </div>
            <button
              onClick={onLogout}
              className="text-emerald-300 hover:text-red-400 hover:bg-emerald-900/40 p-1.5 sm:p-2 rounded-xl transition cursor-pointer"
              title="Sair do Sistema"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}
