import React, { useState } from "react";
import Navbar from "./components/Navbar.js";
import CrmDashboard from "./components/CrmDashboard.js";
import ProductFlowchart from "./components/ProductFlowchart.js";
import Login from "./components/Login.js";
import SettingsModal from "./components/SettingsModal.js";
import { Leaf, Award, ShieldCheck, Zap } from "lucide-react";

interface UserProfile {
  name: string;
  role: string;
  email: string;
  username?: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<"crm" | "advisor">("crm");
  const [user, setUser] = useState<UserProfile | null>(() => {
    const savedUser = localStorage.getItem("premix_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [showSettings, setShowSettings] = useState(false);

  const isAdmin = user?.role === "Administrador" || user?.username === "randal";

  const handleLoginSuccess = (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
    localStorage.setItem("premix_user", JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("premix_user");
    setShowSettings(false);
  };

  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between font-sans">
      
      {/* Navbar with tab switching */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        onLogout={handleLogout}
        onSettingsClick={() => setShowSettings(true)}
        showSettings={showSettings}
        isAdmin={isAdmin}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1">
        
        {/* Dynamic content rendering based on active tab */}
        {activeTab === "crm" ? (
          <CrmDashboard user={user} />
        ) : (
          <ProductFlowchart />
        )}

      </main>

      {/* Structured Branding Footer */}
      <footer className="bg-white border-t border-gray-100 py-10 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Top marketing/benefit pillars */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 border-b border-gray-50 pb-8 mb-8 text-center md:text-left">
            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
                <Leaf className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-xs font-bold text-gray-900 uppercase">Tecnologia Fator P</h5>
                <p className="text-[11px] text-gray-500 mt-0.5">Aditivo biológico natural exclusivo para digestão ruminal rápida.</p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-xs font-bold text-gray-900 uppercase">Segurança Nutricional</h5>
                <p className="text-[11px] text-gray-500 mt-0.5">Seguimento rígido das normas de proteção contra intoxicação com uréia.</p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-xs font-bold text-gray-900 uppercase">Máxima Assertividade</h5>
                <p className="text-[11px] text-gray-500 mt-0.5">Algoritmos formulados para obter a combinação mais lucrativa de ganho.</p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-xs font-bold text-gray-900 uppercase">Sustentabilidade</h5>
                <p className="text-[11px] text-gray-500 mt-0.5">Redução comprovada das emissões de metano a pasto na pecuária.</p>
              </div>
            </div>
          </div>

          {/* Bottom corporate details */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-400">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-emerald-800 tracking-wider font-sans text-sm">PREMIX</span>
              <span>&copy; 2026. Todos os direitos reservados. Nutrição Animal Valorizando a Terra.</span>
            </div>
            <div className="flex gap-4">
              <a 
                href="https://premix.com.br/nutricao-animal-produtos/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-emerald-600 font-semibold transition"
              >
                Catálogo Oficial Premix
              </a>
              <span>&bull;</span>
              <span>CRM & Advisory v2.5</span>
            </div>
          </div>

        </div>
      </footer>

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)} 
        userRole={user.role} 
      />

    </div>
  );
}
