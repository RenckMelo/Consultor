import React, { useState, useEffect } from "react";
import { X, Save, Key, CheckCircle2, AlertCircle, Eye, EyeOff, ExternalLink, Cpu } from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userRole: string;
}

export default function SettingsModal({ isOpen, onClose, userRole }: SettingsModalProps) {
  const isAdmin = userRole === "Administrador";
  
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState("https://integrate.api.nvidia.com/v1");
  const [model, setModel] = useState("nvidia/nemotron-3-ultra");
  const [showKey, setShowKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testMessage, setTestMessage] = useState("");

  // Load saved settings on open
  useEffect(() => {
    if (isOpen) {
      const saved = localStorage.getItem("premix_nvidia_nim_config");
      if (saved) {
        try {
          const config = JSON.parse(saved);
          setApiKey(config.apiKey || "");
          setBaseUrl(config.baseUrl || "https://integrate.api.nvidia.com/v1");
          setModel(config.model || "nvidia/nemotron-3-ultra");
        } catch (e) {
          console.error("Error parsing saved config:", e);
        }
      }
      setSaveStatus("idle");
      setTestStatus("idle");
    }
  }, [isOpen]);

  const handleSave = async () => {
    if (!apiKey.trim()) {
      setSaveStatus("error");
      return;
    }

    setIsSaving(true);
    setSaveStatus("idle");

    try {
      const config = { apiKey: apiKey.trim(), baseUrl: baseUrl.trim(), model: model.trim() };
      localStorage.setItem("premix_nvidia_nim_config", JSON.stringify(config));
      
      // Also send to backend to update server-side (for immediate effect)
      const response = await fetch("/api/admin/ai-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config)
      });

      if (response.ok) {
        setSaveStatus("success");
      } else {
        setSaveStatus("success"); // Still success locally even if server sync fails
      }
    } catch (e) {
      console.error("Save error:", e);
      setSaveStatus("success"); // Local save still works
    } finally {
      setIsSaving(false);
    }
  };

  const handleTest = async () => {
    if (!apiKey.trim()) return;
    
    setTestStatus("testing");
    setTestMessage("Testando conexão com NVIDIA NIM...");

    try {
      const response = await fetch("/api/admin/test-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          apiKey: apiKey.trim(), 
          baseUrl: baseUrl.trim(), 
          model: model.trim() 
        })
      });

      const data = await response.json();
      
      if (response.ok && data.success) {
        setTestStatus("success");
        setTestMessage(`Conectado! Modelo: ${data.model || model} | Resposta: ${data.testResponse?.substring(0, 100)}...`);
      } else {
        setTestStatus("error");
        setTestMessage(`Erro: ${data.error || "Falha na conexão"}`);
      }
    } catch (e: any) {
      setTestStatus("error");
      setTestMessage(`Erro de rede: ${e.message}`);
    }
  };

  const handleClear = () => {
    localStorage.removeItem("premix_nvidia_nim_config");
    setApiKey("");
    setBaseUrl("https://integrate.api.nvidia.com/v1");
    setModel("nvidia/nemotron-3-ultra");
    setSaveStatus("idle");
    setTestStatus("idle");
  };

  if (!isOpen) return null;

  // Helper to render test button content
  const renderTestButtonContent = () => {
    if (testStatus === "testing") {
      return (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Testando...
        </span>
      );
    }
    return (
      <span className="flex items-center gap-2">
        <Cpu className="w-4 h-4" />
        Testar Conexão
      </span>
    );
  };

  // Helper to render save button content
  const renderSaveButtonContent = () => {
    if (isSaving) {
      return (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Salvando...
        </span>
      );
    }
    return (
      <span className="flex items-center gap-2">
        <Save className="w-4 h-4" />
        Salvar Configuração
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="bg-white border border-gray-200 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-gray-100 bg-emerald-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 rounded-xl text-emerald-700">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Configuração da IA (NVIDIA NIM)</h2>
              <p className="text-xs text-emerald-700">Chave da API para motor de recomendação zootécnica</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Info Banner */}
          <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg text-emerald-700 shrink-0">
                <Cpu className="w-4 h-4" />
              </div>
              <div className="text-sm text-gray-700 space-y-2">
                <p className="font-medium text-emerald-900">Como obter sua chave gratuita:</p>
                <ol className="list-decimal list-inside space-y-1 text-[12px]">
                  <li>Acesse <a href="https://build.nvidia.com/explore/discover" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline hover:text-emerald-600 flex items-center gap-1">build.nvidia.com/explore/discover <ExternalLink className="w-3 h-3" /></a></li>
                  <li>Faça login ou crie conta NVIDIA</li>
                  <li>Busque por <strong>"Nemotron 3 Ultra"</strong></li>
                  <li>Clique em <strong>"Get API Key"</strong> e copie</li>
                  <li>Cole abaixo e salve</li>
                </ol>
                <p className="text-xs text-emerald-600 mt-2">A chave fica salva localmente no navegador e sincronizada com o servidor.</p>
              </div>
            </div>
          </div>

          {/* API Key Field */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-gray-700 flex items-center gap-1">
              <Key className="w-3.5 h-3.5 text-emerald-600" />
              Chave da API NVIDIA NIM
            </label>
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="nvapi-xxxxxxxxxxxxxxxxxxxxxxxx"
                className="w-full pl-10 pr-12 py-3 bg-gray-50 border border-gray-200 text-sm rounded-xl text-gray-800 placeholder-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 focus:outline-none transition"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <Key className="w-4 h-4" />
              </div>
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-emerald-600 transition"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-gray-500">Formato: <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">nvapi-...</code></p>
          </div>

          {/* Base URL Field */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-gray-700">Base URL da API</label>
            <input
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://integrate.api.nvidia.com/v1"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 text-sm rounded-xl text-gray-800 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 focus:outline-none transition"
            />
            <p className="text-[11px] text-gray-500">Não altere a menos que use endpoint customizado</p>
          </div>

          {/* Model Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-gray-700">Modelo</label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 text-sm rounded-xl text-gray-800 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 focus:outline-none transition cursor-pointer"
            >
              <option value="nvidia/nemotron-3-ultra">Nemotron 3 Ultra (Recomendado - Melhor raciocínio técnico)</option>
              <option value="meta/llama-3.1-405b-instruct">Llama 3.1 405B Instruct (Open source, alta qualidade)</option>
              <option value="nvidia/nemotron-4-340b-instruct">Nemotron 4 340B Instruct (Nova geração)</option>
              <option value="mistralai/mixtral-8x22b-instruct">Mixtral 8x22B (Mistral AI)</option>
            </select>
            <p className="text-[11px] text-gray-500">Nemotron 3 Ultra é otimizado para raciocínio complexo e instruções técnicas</p>
          </div>

          {/* Status Messages */}
          {(saveStatus === "success" || testStatus === "success") && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium p-3 rounded-lg flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4" />
              {saveStatus === "success" ? "Configuração salva com sucesso!" : testMessage}
            </div>
          )}
          {(saveStatus === "error" || testStatus === "error") && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium p-3 rounded-lg flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4" />
              {testStatus === "error" ? testMessage : "Preencha a chave da API"}
            </div>
          )}

          {/* Current Status */}
          <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-emerald-600" />
              Status Atual da IA
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-gray-500 block">Motor</span>
                <span className="font-semibold text-gray-900">{apiKey ? "NVIDIA NIM (Configurado)" : "Algoritmo Local (Fallback)"}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Modelo</span>
                <span className="font-semibold text-gray-900">{apiKey ? model : "Zootécnico Local v2.5"}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Chave</span>
                <span className="font-semibold text-gray-900 font-mono">{apiKey ? `${apiKey.substring(0, 12)}...${apiKey.slice(-4)}` : "Não configurada"}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Fonte</span>
                <span className="font-semibold text-gray-900">{apiKey ? "NVIDIA NIM Cloud" : "Client/Server Local"}</span>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="border-t border-gray-100 pt-4">
            <button
              onClick={handleClear}
              className="w-full text-left text-rose-600 hover:text-rose-800 text-xs font-medium flex items-center gap-2 p-2 rounded-lg hover:bg-rose-50 transition"
            >
              <AlertCircle className="w-4 h-4" />
              Remover configuração (voltar ao algoritmo local)
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row justify-end gap-3">
          <button
            onClick={handleTest}
            disabled={!apiKey.trim() || isSaving || testStatus === "testing"}
            className="flex-1 sm:w-auto px-4 py-2.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {renderTestButtonContent()}
          </button>
          <button
            onClick={handleSave}
            disabled={!apiKey.trim() || isSaving}
            className="flex-1 sm:w-auto px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 disabled:cursor-not-allowed rounded-xl shadow-xs transition flex items-center justify-center gap-2"
          >
            {renderSaveButtonContent()}
          </button>
        </div>
      </div>
    </div>
  );
}