import React, { useState, useEffect } from "react";
import { 
  Sprout, Settings, Droplet, Eye, ShieldAlert, Check, HelpCircle, 
  RefreshCw, Cpu, BookOpen, Sparkles, ChevronRight, CheckCircle2, AlertTriangle, PlayCircle,
  MessageSquare, Send, Copy, UserCheck, ExternalLink
} from "lucide-react";
import { PREMIX_PRODUCTS, PremixProduct } from "../premixProducts.js";
import { AdvisorFilters, Client } from "../types.js";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { db, handleFirestoreError, OperationType, recordAiUsage } from "../firebase.js";
import GlobalAiQuotaWidget from "./GlobalAiQuotaWidget";

const LOADING_STEPS = [
  "Analisando equilíbrio da microbiota ruminal...",
  "Avaliando disponibilidade de Nitrogênio Não Proteico...",
  "Alinhando taxa de passagem com o teor de fibra do pasto...",
  "Verificando restrições de segurança do cocho...",
  "Otimizando combinação com o aditivo Fator P...",
  "Consolidando parecer técnico com inteligência artificial PREMIX..."
];

export default function ProductFlowchart() {
  const [filters, setFilters] = useState<AdvisorFilters>({
    atividade: "",
    objetivo: "",
    pasture: "",
    frequency: "",
    cochoType: ""
  });

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [filteredProducts, setFilteredProducts] = useState<PremixProduct[]>(PREMIX_PRODUCTS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingTextIndex, setLoadingTextIndex] = useState(0);
  const [recommendationResult, setRecommendationResult] = useState<string | null>(null);
  const [recommendationContext, setRecommendationContext] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // IA Chat States
  const [rightTab, setRightTab] = useState<"recommendation" | "chat">("recommendation");
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([
    {
      role: "assistant",
      content: "Olá! Sou o Consultor Zootécnico Virtual da PREMIX. Como posso ajudar você a planejar o manejo correto ou tirar dúvidas sobre o uso seguro dos nossos suplementos hoje? (ex: pergunte sobre adaptação à uréia, tamanho ideal de cochos ou cuidados com a chuva)."
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatSending, setIsChatSending] = useState(false);

  // CRM Linking States
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [isLinking, setIsLinking] = useState(false);
  const [linkSuccess, setLinkSuccess] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // Load clients from Firebase Firestore
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const clientsCol = collection(db, "clients");
        const snapshot = await getDocs(clientsCol);
        const list: Client[] = [];
        snapshot.forEach(doc => {
          list.push({ id: doc.id, ...doc.data() } as Client);
        });
        list.sort((a, b) => a.name.localeCompare(b.name));
        setClients(list);
      } catch (err) {
        console.error("Erro ao carregar produtores no fluxograma:", err);
        handleFirestoreError(err, OperationType.LIST, "clients");
      }
    };
    fetchClients();
  }, []);

  // Build a professional WhatsApp message from recommendation + filters
  const buildWhatsAppMessage = (recommendation: string, currentFilters: AdvisorFilters) => {
    if (!recommendation) return "";
    
    // Extract product name from recommendation
    const productMatch = recommendation.match(/\*\*([^*]+)\*\*/);
    const productName = productMatch ? productMatch[1] : "Suplemento Premix";
    
    // Extract consumption info from recommendation
    const consumoMatch = recommendation.match(/Consumo[^:]*:\s*([^\n]+)/i) || 
                         recommendation.match(/consumo[^:]*:\s*([^\n]+)/i);
    const consumo = consumoMatch ? consumoMatch[1].trim() : "Conforme recomendação técnica";
    
    // Format frequency
    const freqLabels: Record<string, string> = {
      "diariamente": "Diariamente (todos os dias)",
      "2x_semana": "2 vezes por semana",
      "3x_semana": "3 vezes por semana"
    };
    
    // Format cocho type
    const cochoLabels: Record<string, string> = {
      "mineral": "Sal Mineral (4 cm/animal)",
      "ureiado": "Ureiado (8 cm/animal)",
      "proteinado": "Proteinado/Adensado (10-15 cm/animal)",
      "proteico_energetico": "Proteico Energético/Ração (30 cm/animal)"
    };
    
    // Format pasture
    const pastureLabels: Record<string, string> = {
      "verde_alta": "Pasto Verde Abundante (Águas)",
      "seco_alta": "Pasto Seco com Muita Bucha",
      "seco_baixa": "Pasto Seco com Pouca Bucha (Degradado)"
    };
    
    // Format objetivo
    const objetivoLabels: Record<string, string> = {
      "mantenca": "Mantença",
      "pequenos_ganhos": "Pequenos Ganhos",
      "medios_ganhos": "Médios Ganhos",
      "grandes_ganhos": "Grandes Ganhos"
    };
    
    // Format atividade
    const atividadeLabels: Record<string, string> = {
      "cria": "Cria",
      "recria": "Recria",
      "engorda": "Engorda"
    };

    const mensagem = `🐄 *PREMIX - Recomendação Nutricional*

*Produtor:* [Nome do Produtor]
*Fazenda:* [Nome da Fazenda]

*📋 DIAGNÓSTICO DO LOTE:*
• Atividade: ${atividadeLabels[currentFilters.atividade] || currentFilters.atividade}
• Objetivo: ${objetivoLabels[currentFilters.objetivo] || currentFilters.objetivo}
• Condição do Pasto: ${pastureLabels[currentFilters.pasture] || currentFilters.pasture}
• Frequência de Salga: ${freqLabels[currentFilters.frequency] || currentFilters.frequency}
• Estrutura de Cocho: ${cochoLabels[currentFilters.cochoType] || currentFilters.cochoType}

*✅ PRODUTO RECOMENDADO:*
*${productName}*

*📦 CONSUMO ORIENTADO:*
${consumo}

*📋 MODO DE USO:*
• Fornecer em cochos ${currentFilters.cochoType === "mineral" || currentFilters.cochoType === "ureiado" ? "cobertos" : "cobertos (obrigatório para produtos com uréia)"}
• Frequência de abastecimento: ${freqLabels[currentFilters.frequency] || currentFilters.frequency}
• ${currentFilters.cochoType === "mineral" ? "Mínimo 4 cm lineares por animal" : currentFilters.cochoType === "ureiado" ? "Mínimo 8 cm lineares por animal" : currentFilters.cochoType === "proteinado" ? "Mínimo 10-15 cm lineares por animal" : "Mínimo 30 cm lineares por animal"}

*⚠️ OBSERVAÇÕES IMPORTANTES:*
${currentFilters.cochoType !== "proteico_energetico" && (currentFilters.objetivo === "medios_ganhos" || currentFilters.objetivo === "grandes_ganhos") 
  ? "• *ATENÇÃO:* Para atingir ${objetivoLabels[currentFilters.objetivo]}, recomenda-se expandir cocho para 10-15 cm (proteinado) ou 30 cm (energético) e fornecimento diário."
  : ""}
${currentFilters.frequency !== "diariamente" && (currentFilters.objetivo === "medios_ganhos" || currentFilters.objetivo === "grandes_ganhos")
  ? "• *ATENÇÃO:* Frequência intermitente impede uso seguro de proteinados/energéticos. Apenas aditivados de baixo consumo são seguros neste manejo."
  : ""}
${currentFilters.cochoType === "ureiado" || recommendation.includes("uréia") || recommendation.includes("Ureia") || recommendation.includes("UREIA")
  ? "• *CRÍTICO:* Produto contém uréia. Cocho DEVE ser coberto. Chuva + uréia = risco de morte."
  : ""}

*📞 Próximos Passos:*
1. Adquirir o produto indicado
2. Seguir protocolo de adaptação (se contiver uréia: 7 dias)
3. Monitorar cocho diariamente
4. Acompanhar ganho de peso e score fecal

*Equipe Técnica PREMIX*
_Nutrição Animal Valorizando a Terra_`;

    return mensagem;
  };

  // Legacy function for backward compatibility
  const extractClientMessage = (text: string) => {
    if (!text) return "";
    const delimiter = "### Mensagem Pronta para Envio";
    const idx = text.indexOf(delimiter);
    if (idx !== -1) {
      const afterDelimiter = text.substring(idx + delimiter.length);
      const lines = afterDelimiter.split("\n");
      return lines
        .map(line => line.trim())
        .filter(line => line !== "" && !line.startsWith("*(Gere") && !line.startsWith("(Gere") && !line.startsWith("*(WhatsApp") && !line.startsWith("(WhatsApp") && !line.startsWith("*(WhatsApp / CRM)"))
        .join("\n");
    }
    return "";
  };

  const handleLinkToClient = async () => {
    if (!selectedClientId || !recommendationResult) return;
    setIsLinking(true);
    setLinkSuccess(false);

    try {
      const clientDocRef = doc(db, "clients", selectedClientId);
      
      const simSummary = `Atividade: ${filters.atividade.toUpperCase()}, Objetivo: ${filters.objetivo.replace("_", " ").toUpperCase()}, Pasto: ${filters.pasture.replace("_", " ").toUpperCase()}, Cocho: ${filters.cochoType.toUpperCase()}`;
      
      const readyMessage = buildWhatsAppMessage(recommendationResult, filters) || extractClientMessage(recommendationResult) || "Recomendação gerada.";

      await updateDoc(clientDocRef, {
        positioning: simSummary,
        latestMessages: `[Recomendação] ${readyMessage}`
      });

      setLinkSuccess(true);
      setTimeout(() => setLinkSuccess(false), 4000);
      
      // Reload the clients list so the changes reflect in local state
      const clientsCol = collection(db, "clients");
      const snapshot = await getDocs(clientsCol);
      const list: Client[] = [];
      snapshot.forEach(doc => {
        list.push({ id: doc.id, ...doc.data() } as Client);
      });
      list.sort((a, b) => a.name.localeCompare(b.name));
      setClients(list);
    } catch (err) {
      console.error("Erro ao vincular recomendação ao cliente:", err);
      handleFirestoreError(err, OperationType.UPDATE, `clients/${selectedClientId}`);
    } finally {
      setIsLinking(false);
    }
  };

  // Auto-scroll chat window when new messages arrive
  useEffect(() => {
    const scroller = document.getElementById("chat-messages-scroller");
    if (scroller) {
      scroller.scrollTop = scroller.scrollHeight;
    }
  }, [chatMessages, isChatSending, rightTab]);

  // Cycle through loading texts during generation
  useEffect(() => {
    let interval: any;
    if (isGenerating) {
      interval = setInterval(() => {
        setLoadingTextIndex((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 2000);
    } else {
      setLoadingTextIndex(0);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  // Real-time filtering as options are clicked - MATCHES SERVER-SIDE LOGIC EXACTLY
  useEffect(() => {
    const matched = PREMIX_PRODUCTS.filter(product => {
      // 1. Filter by Atividade if selected
      if (filters.atividade && !product.objective.includes(filters.atividade)) {
        return false;
      }
      // 2. Filter by Objetivo if selected
      if (filters.objetivo && !product.performanceObjective.includes(filters.objetivo)) {
        return false;
      }
      // 3. Filter by Pasture if selected
      if (filters.pasture && !product.pasture.includes(filters.pasture)) {
        return false;
      }
      // 4. Check cocho spacing constraints (CRITICAL FOR SAFETY - matches server):
      // - mineral (4cm): Only mineral/aditivado WITHOUT urea (safe for uncovered, intermittent)
      // - ureiado (8cm): Mineral/aditivado WITH urea allowed (dry season urea supplements)
      // - proteinado (10-15cm): Mineral, aditivado, proteico (medium consumption)
      // - proteico_energetico (30cm): ALL categories including energetico/confinamento
      if (filters.cochoType) {
        if (filters.cochoType === "mineral") {
          if (product.category !== "mineral" && product.category !== "aditivado") return false;
          if (product.hasUrea) return false; // No urea in 4cm uncovered troughs
        } else if (filters.cochoType === "ureiado") {
          if (product.category !== "mineral" && product.category !== "aditivado") return false;
          // Urea products allowed here
        } else if (filters.cochoType === "proteinado") {
          if (product.category !== "mineral" && product.category !== "aditivado" && product.category !== "proteico") return false;
        } else if (filters.cochoType === "proteico_energetico") {
          // All categories allowed - no restriction
        }
      }
      // 5. Check feeding frequency constraints (CRITICAL FOR SAFETY - matches server):
      // - 2x/semana or 3x/semana: ONLY mineral/aditivado (low consumption, self-limiting)
      // - diariamente: All categories allowed
      if (filters.frequency) {
        if (filters.frequency === "2x_semana" || filters.frequency === "3x_semana") {
          if (product.category !== "mineral" && product.category !== "aditivado") return false;
        }
      }
      return true;
    });

    setFilteredProducts(matched);
  }, [filters]);

  const handleSelectOption = (field: keyof AdvisorFilters, value: string, nextStep: number) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    if (nextStep > currentStep && nextStep <= 6) {
      setCurrentStep(nextStep);
    }
  };

  const handleReset = () => {
    setFilters({
      atividade: "",
      objetivo: "",
      pasture: "",
      frequency: "",
      cochoType: ""
    });
    setCurrentStep(1);
    setRecommendationResult(null);
    setErrorMsg(null);
  };

  const handleGenerateAdvisorResult = async () => {
    // Validate that all fields are filled
    if (!filters.atividade || !filters.objetivo || !filters.pasture || !filters.frequency || !filters.cochoType) {
      setErrorMsg("Por favor, responda a todas as etapas do fluxograma para podermos gerar a recomendação precisa.");
      return;
    }

    setIsGenerating(true);
    setErrorMsg(null);
    setRecommendationResult(null);

    try {
      const response = await fetch("/api/advisor/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(filters)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao consultar o servidor de assessoria zootécnica.");
      }

      setRecommendationResult(data.recommendation);
      // Store recommendation context for chat (product name + key details)
      if (data.bestProduct) {
        const bestProd = PREMIX_PRODUCTS.find(p => p.id === data.bestProduct);
        if (bestProd) {
          setRecommendationContext(`**Produto Recomendado**: ${bestProd.name}
**Categoria**: ${bestProd.category}
**Descrição**: ${bestProd.description}
**Consumo**: ${bestProd.recommendationNote}
**Contém Uréia**: ${bestProd.hasUrea ? "Sim" : "Não"}
**Contém Fator P**: ${bestProd.hasFatorP ? "Sim" : "Não"}
**Filtros do Lote**: Atividade: ${filters.atividade}, Objetivo: ${filters.objetivo}, Pasto: ${filters.pasture}, Frequência: ${filters.frequency}, Cocho: ${filters.cochoType}`);
        }
      }
      setRightTab("recommendation"); // Auto-switch to recommendation tab
      
      // Record usage in global Firestore counter
      recordAiUsage(`Parecer Zootécnico: ${filters.atividade.toUpperCase()}`);
    } catch (e: any) {
      console.error(e);
      setErrorMsg(e.message || "Ocorreu um erro ao conectar ao consultor de IA da Premix. Por favor, tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSendChatMessage = async (customText?: string) => {
    const textToSend = customText || chatInput;
    if (!textToSend.trim() || isChatSending) return;

    const newUserMessage = { role: "user" as const, content: textToSend };
    const updatedMessages = [...chatMessages, newUserMessage];
    
    setChatMessages(updatedMessages);
    setChatInput("");
    setIsChatSending(true);

    try {
      const response = await fetch("/api/advisor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          filters: filters,
          recommendationContext: recommendationContext
        })
      });

      if (!response.ok) {
        throw new Error("Erro de comunicação com o assistente.");
      }

      const data = await response.json();
      setChatMessages(prev => [...prev, { role: "assistant", content: data.reply }]);

      // Record usage in global Firestore counter
      recordAiUsage(`Dúvida Chat: ${textToSend.substring(0, 30)}...`);
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, { 
        role: "assistant", 
        content: "Desculpe, ocorreu um erro de conexão com o Zootecnista Virtual. Por favor, tente novamente." 
      }]);
    } finally {
      setIsChatSending(false);
    }
  };

  // Helper to parse the markdown response into styled React divs for a highly professional output
  const renderFormattedRecommendation = (text: string) => {
    if (!text) return null;

    const lines = text.split("\n");
    let inList = false;

    return lines.map((line, idx) => {
      const trimmed = line.trim();

      // Skip empty lines or render spacers
      if (trimmed === "") {
        return <div key={idx} className="h-2" />;
      }

      // Check for main headings like '### Diagnóstico Técnico'
      if (trimmed.startsWith("###")) {
        const headingText = trimmed.replace("###", "").trim();
        return (
          <h4 
            key={idx} 
            className="text-lg font-bold text-emerald-900 border-l-4 border-emerald-600 pl-3 mt-6 mb-3 font-sans uppercase tracking-tight flex items-center gap-2"
          >
            <Sparkles className="w-4.5 h-4.5 text-emerald-600" />
            {headingText}
          </h4>
        );
      }

      // Check for subheadings '##'
      if (trimmed.startsWith("##")) {
        const headingText = trimmed.replace("##", "").trim();
        return (
          <h3 
            key={idx} 
            className="text-xl font-extrabold text-gray-900 mt-8 mb-4 tracking-tight border-b border-gray-100 pb-2"
          >
            {headingText}
          </h3>
        );
      }

      // Check for bold warning statements
      if (trimmed.toLowerCase().includes("atendimento") || trimmed.toLowerCase().includes("atenção") || trimmed.toLowerCase().includes("perigo") || trimmed.toLowerCase().includes("alerta")) {
        if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
          const listText = trimmed.substring(1).trim();
          return (
            <div key={idx} className="flex items-start gap-2 text-sm text-gray-700 my-1.5 pl-2">
              <span className="text-emerald-600 mt-1.5">•</span>
              <p className="flex-1">
                <span className="bg-rose-50 border border-rose-200 text-rose-800 rounded px-1.5 py-0.5 text-xs font-bold mr-1">ALERTA</span>
                {listText.replace(/\*\*/g, "")}
              </p>
            </div>
          );
        }
      }

      // Render bullet lists
      if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
        const listText = trimmed.substring(1).trim();
        // Highlight first words before colon if any
        const colonIndex = listText.indexOf(":");
        if (colonIndex !== -1) {
          const boldPart = listText.substring(0, colonIndex).replace(/\*\*/g, "").trim();
          const normalPart = listText.substring(colonIndex + 1).trim();
          return (
            <div key={idx} className="flex items-start gap-2 text-sm text-gray-700 my-1.5 pl-4">
              <Check className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
              <p className="flex-1">
                <strong className="text-gray-900 font-semibold">{boldPart}:</strong> {normalPart}
              </p>
            </div>
          );
        }

        return (
          <div key={idx} className="flex items-start gap-2 text-sm text-gray-700 my-1.5 pl-4">
            <Check className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
            <span className="flex-1">{listText.replace(/\*\*/g, "")}</span>
          </div>
        );
      }

      // Normal text lines with some bold markers inside
      let renderedText: React.ReactNode = trimmed;
      if (trimmed.includes("**")) {
        const parts = trimmed.split("**");
        renderedText = parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-bold text-gray-900">{part}</strong> : part);
      }

      return (
        <p key={idx} className="text-sm text-gray-600 leading-relaxed pl-1 my-2">
          {renderedText}
        </p>
      );
    });
  };

  return (
    <div className="space-y-6">
      {/* Global AI Quota Bar */}
      <GlobalAiQuotaWidget />

      <div id="product-advisor-view" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* LEFT PANEL: Interactive flowchart steps */}
      <div className="lg:col-span-7 bg-white border border-gray-100 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-6">
        <div>
          {/* Header */}
          <div className="border-b border-gray-50 pb-4 mb-6">
            <div className="flex items-center gap-2 text-emerald-700">
              <Cpu className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Premix Tech Advisor</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mt-1">
              Fluxograma de Decisão de Nutrição Animal
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Selecione as variáveis do seu rebanho e infraestrutura. O sistema filtra os produtos e a IA calcula a formulação perfeita.
            </p>
          </div>

          {/* Progress indicators */}
          <div className="flex items-center gap-1.5 mb-8">
            {[1, 2, 3, 4, 5].map((stepNum) => (
              <button
                key={stepNum}
                onClick={() => {
                  if (stepNum < currentStep || filters.atividade) {
                    setCurrentStep(stepNum);
                  }
                }}
                className={`h-2 flex-1 rounded-full transition duration-300 cursor-pointer ${
                  currentStep === stepNum 
                    ? "bg-emerald-600" 
                    : stepNum < currentStep 
                      ? "bg-emerald-200" 
                      : "bg-gray-100"
                }`}
                title={`Etapa ${stepNum}`}
              />
            ))}
          </div>

          {/* STEP 1: ATIVIDADE */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-in fade-in duration-200" id="flowchart-step-1">
              <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <span className="bg-emerald-100 text-emerald-800 text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">1</span>
                Qual a Atividade do lote de animais?
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <button
                  id="opt-atividade-cria"
                  onClick={() => handleSelectOption("atividade", "cria", 2)}
                  className={`flex flex-col items-center justify-center p-5 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.atividade === "cria"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-3">
                    <Sprout className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold">Cria</span>
                  <span className="text-[11px] text-gray-500 mt-1 max-w-[150px]">Produzir bezerros, matrizes, vacas de cria</span>
                </button>

                <button
                  id="opt-atividade-recria"
                  onClick={() => handleSelectOption("atividade", "recria", 2)}
                  className={`flex flex-col items-center justify-center p-5 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.atividade === "recria"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-3">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold">Recria</span>
                  <span className="text-[11px] text-gray-500 mt-1 max-w-[150px]">Crescimento de bezerros desmamados e garrotes</span>
                </button>

                <button
                  id="opt-atividade-engorda"
                  onClick={() => handleSelectOption("atividade", "engorda", 2)}
                  className={`flex flex-col items-center justify-center p-5 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.atividade === "engorda"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-3">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold">Engorda</span>
                  <span className="text-[11px] text-gray-500 mt-1 max-w-[150px]">Terminação e engorda acelerada para abate</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: OBJETIVO */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-in fade-in duration-200" id="flowchart-step-2">
              <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <span className="bg-emerald-100 text-emerald-800 text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">2</span>
                Qual o Objetivo de desempenho do lote?
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
                <button
                  id="opt-objetivo-mantenca"
                  onClick={() => handleSelectOption("objetivo", "mantenca", 3)}
                  className={`flex flex-col items-center justify-center p-4 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.objetivo === "mantenca"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-2">
                    <Eye className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold">Mantença</span>
                  <span className="text-[10px] text-gray-500 mt-1">Manter o peso corporal</span>
                </button>

                <button
                  id="opt-objetivo-pequenos-ganhos"
                  onClick={() => handleSelectOption("objetivo", "pequenos_ganhos", 3)}
                  className={`flex flex-col items-center justify-center p-4 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.objetivo === "pequenos_ganhos"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-2">
                    <PlayCircle className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold">Pequenos Ganhos</span>
                  <span className="text-[10px] text-gray-500 mt-1">Ganho leve de peso</span>
                </button>

                <button
                  id="opt-objetivo-medios-ganhos"
                  onClick={() => handleSelectOption("objetivo", "medios_ganhos", 3)}
                  className={`flex flex-col items-center justify-center p-4 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.objetivo === "medios_ganhos"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-2">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold">Médios Ganhos</span>
                  <span className="text-[10px] text-gray-500 mt-1">Desenvolvimento equilibrado</span>
                </button>

                <button
                  id="opt-objetivo-grandes-ganhos"
                  onClick={() => handleSelectOption("objetivo", "grandes_ganhos", 3)}
                  className={`flex flex-col items-center justify-center p-4 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.objetivo === "grandes_ganhos"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-2">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold">Grandes Ganhos</span>
                  <span className="text-[10px] text-gray-500 mt-1">Máxima engorda/terminação</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: CONDICAO DO PASTO */}
          {currentStep === 3 && (
            <div className="space-y-4 animate-in fade-in duration-200" id="flowchart-step-3">
              <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <span className="bg-emerald-100 text-emerald-800 text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">3</span>
                Qual a Condição atual do pasto?
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <button
                  id="opt-pasture-verde-alta"
                  onClick={() => handleSelectOption("pasture", "verde_alta", 4)}
                  className={`flex flex-col items-center justify-center p-5 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.pasture === "verde_alta"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-3">
                    <Sprout className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold">Pasto Verde</span>
                  <span className="text-[11px] text-gray-500 mt-1 max-w-[150px]">Pasto verde em alta quantidade de massa</span>
                </button>

                <button
                  id="opt-pasture-seco-alta"
                  onClick={() => handleSelectOption("pasture", "seco_alta", 4)}
                  className={`flex flex-col items-center justify-center p-5 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.pasture === "seco_alta"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-3">
                    <Droplet className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold">Seco com Muita Massa</span>
                  <span className="text-[11px] text-gray-500 mt-1 max-w-[150px]">Pasto seco com muita massa (fibra disponível)</span>
                </button>

                <button
                  id="opt-pasture-seco-baixa"
                  onClick={() => handleSelectOption("pasture", "seco_baixa", 4)}
                  className={`flex flex-col items-center justify-center p-5 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.pasture === "seco_baixa"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-3">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold">Seco com Pouca Massa</span>
                  <span className="text-[11px] text-gray-500 mt-1 max-w-[150px]">Pasto seco com pouca massa (escassez/degradado)</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: FREQUENCIA DE SALGA */}
          {currentStep === 4 && (
            <div className="space-y-4 animate-in fade-in duration-200" id="flowchart-step-4">
              <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <span className="bg-emerald-100 text-emerald-800 text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">4</span>
                Qual a Frequência de salga/abastecimento na semana?
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <button
                  id="opt-freq-diariamente"
                  onClick={() => handleSelectOption("frequency", "diariamente", 5)}
                  className={`flex flex-col items-center justify-center p-5 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.frequency === "diariamente"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-3">
                    <RefreshCw className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold">Diariamente</span>
                  <span className="text-[11px] text-gray-500 mt-1">Todos os dias. Necessário para suplementos de médio/alto consumo.</span>
                </button>

                <button
                  id="opt-freq-2x"
                  onClick={() => handleSelectOption("frequency", "2x_semana", 5)}
                  className={`flex flex-col items-center justify-center p-5 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.frequency === "2x_semana"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-3">
                    <HelpCircle className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold">2x por semana</span>
                  <span className="text-[11px] text-gray-500 mt-1">Adequado para minerais aditivados de baixo consumo.</span>
                </button>

                <button
                  id="opt-freq-3x"
                  onClick={() => handleSelectOption("frequency", "3x_semana", 5)}
                  className={`flex flex-col items-center justify-center p-5 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.frequency === "3x_semana"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-3">
                    <HelpCircle className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold">3x por semana</span>
                  <span className="text-[11px] text-gray-500 mt-1">Manejo intermediário de sal mineral e aditivados.</span>
                </button>
              </div>
            </div>
          )}
          {/* STEP 5: ESTRUTURA DE COCHO */}
          {currentStep === 5 && (
            <div className="space-y-4 animate-in fade-in duration-200" id="flowchart-step-5">
              <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <span className="bg-emerald-100 text-emerald-800 text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">5</span>
                Qual a Estrutura de cocho (espaçamento) disponível?
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <button
                  id="opt-cocho-mineral"
                  onClick={() => handleSelectOption("cochoType", "mineral", 6)}
                  className={`flex flex-col items-center justify-center p-3.5 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.cochoType === "mineral"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-2">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold">Sal Mineral</span>
                  <span className="text-[11px] font-bold text-emerald-800 mt-0.5">4 cm / animal</span>
                  <span className="text-[10px] text-gray-500 mt-1 leading-tight">Restringe a minerais e aditivados.</span>
                </button>

                <button
                  id="opt-cocho-ureiado"
                  onClick={() => handleSelectOption("cochoType", "ureiado", 6)}
                  className={`flex flex-col items-center justify-center p-3.5 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.cochoType === "ureiado"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-2">
                    <Droplet className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold">Ureiado</span>
                  <span className="text-[11px] font-bold text-emerald-800 mt-0.5">8 cm / animal</span>
                  <span className="text-[10px] text-gray-500 mt-1 leading-tight">Ideal para minerais aditivados com uréia na seca.</span>
                </button>

                <button
                  id="opt-cocho-proteinado"
                  onClick={() => handleSelectOption("cochoType", "proteinado", 6)}
                  className={`flex flex-col items-center justify-center p-3.5 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.cochoType === "proteinado"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-2">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold">Proteinado / Adensado</span>
                  <span className="text-[11px] font-bold text-emerald-800 mt-0.5">10 - 15 cm / animal</span>
                  <span className="text-[10px] text-gray-500 mt-1 leading-tight">Permite minerais, adensados e proteinados.</span>
                </button>

                <button
                  id="opt-cocho-proteico-energetico"
                  onClick={() => handleSelectOption("cochoType", "proteico_energetico", 6)}
                  className={`flex flex-col items-center justify-center p-3.5 border rounded-xl text-center transition duration-200 group cursor-pointer ${
                    filters.cochoType === "proteico_energetico"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                      : "bg-gray-50/50 hover:bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition duration-200 mb-2">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold">Proteico Energético / Ração</span>
                  <span className="text-[11px] font-bold text-emerald-800 mt-0.5">30 cm / animal</span>
                  <span className="text-[10px] text-gray-500 mt-1 leading-tight">Viabiliza rações e energéticos de alto consumo.</span>
                </button>
              </div>
            </div>
          )}

          {/* DIAGNOSTIC FORM READY */}
          {currentStep === 6 && (
            <div className="space-y-5 animate-in fade-in duration-200" id="flowchart-step-6">
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 text-center">
                <Sparkles className="w-7 h-7 text-emerald-600 mx-auto mb-1.5" />
                <h4 className="text-sm font-bold text-emerald-900 uppercase tracking-wider">Mapeamento Concluído!</h4>
                <p className="text-xs text-emerald-700 mt-1">
                  Mapeamos as características de manejo de seu gado. Selecione a percepção do ano passado se houver e clique para gerar a recomendação técnica.
                </p>
              </div>

              {/* Percepção do ano anterior */}
              <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-3.5 space-y-2">
                <label className="block text-xs font-bold text-gray-700 flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
                  Percepção sobre o produto utilizado no ano passado (Entender e Ajustar):
                </label>
                <select
                  value={filters.previousYearPerception || "Satisfatório / Ótimo resultado"}
                  onChange={(e) => setFilters(prev => ({ ...prev, previousYearPerception: e.target.value }))}
                  className="w-full text-xs bg-white border border-gray-300 rounded-lg p-2 font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="Satisfatório / Ótimo resultado">Satisfatório — Boa aceitação e ganho de peso dentro do esperado</option>
                  <option value="Consumo acima do esperado">Consumo elevado — Gostaria de ajustar o controle de ingestão</option>
                  <option value="Ganho de peso abaixo da meta">Ganho abaixo — Necessidade de intensificar a proteína/energia</option>
                  <option value="Região de seca extrema">Região muito seca — Necessita maior concentração de proteína (linha Seca)</option>
                  <option value="Primeiro uso / Lote novo">Primeiro uso na fazenda — Sem histórico anterior</option>
                </select>
              </div>

              {/* Summary table of answers */}
              <div className="border border-gray-100 rounded-xl divide-y divide-gray-50 text-xs">
                <div className="p-2.5 flex justify-between">
                  <span className="text-gray-400 font-medium">Atividade do Lote:</span>
                  <span className="font-bold text-gray-800 uppercase">{filters.atividade}</span>
                </div>
                <div className="p-2.5 flex justify-between">
                  <span className="text-gray-400 font-medium">Objetivo (Ganhos):</span>
                  <span className="font-bold text-gray-800 uppercase">{filters.objetivo?.replace("_", " ")}</span>
                </div>
                <div className="p-2.5 flex justify-between">
                  <span className="text-gray-400 font-medium">Condição do Pasto:</span>
                  <span className="font-bold text-gray-800 uppercase">{filters.pasture?.replace("_", " ")}</span>
                </div>
                <div className="p-2.5 flex justify-between">
                  <span className="text-gray-400 font-medium">Frequência Salga:</span>
                  <span className="font-bold text-gray-800 uppercase">{filters.frequency?.replace("_", " ")}</span>
                </div>
                <div className="p-2.5 flex justify-between">
                  <span className="text-gray-400 font-medium font-semibold text-emerald-900">Estrutura de Cocho:</span>
                  <span className="font-bold text-emerald-900 uppercase">
                    {filters.cochoType === "mineral" ? "4 cm (Sal Mineral)" : filters.cochoType === "ureiado" ? "8 cm (Ureiado)" : filters.cochoType === "proteinado" ? "10-15 cm (Proteinado)" : "30 cm (Energético/Ração)"}
                  </span>
                </div>
              </div>

              {errorMsg && (
                <div className="bg-rose-50 border border-rose-100 text-rose-800 text-xs font-semibold p-3 rounded-lg flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  {errorMsg}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 py-3 text-xs font-semibold text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-xl transition duration-200 cursor-pointer"
                >
                  Reiniciar Perguntas
                </button>
                <button
                  id="btn-trigger-advisor"
                  onClick={handleGenerateAdvisorResult}
                  disabled={isGenerating}
                  className="flex-[2] py-3 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 rounded-xl shadow-xs transition duration-200 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Cpu className="w-4 h-4" />
                  Gerar Parecer de IA &rarr;
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom bar with step triggers */}
        <div className="flex items-center justify-between border-t border-gray-50 pt-4 mt-6">
          <button
            id="btn-prev-step"
            disabled={currentStep === 1 || isGenerating}
            onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
            className="text-xs font-semibold text-gray-500 hover:text-gray-800 disabled:text-gray-300 transition duration-200 cursor-pointer"
          >
            &larr; Voltar
          </button>

          <span className="text-xs text-gray-400 font-medium font-mono">
            Etapa {currentStep} de 6
          </span>

          {currentStep < 6 ? (
            <button
              id="btn-next-step"
              disabled={
                (currentStep === 1 && !filters.atividade) ||
                (currentStep === 2 && !filters.objetivo) ||
                (currentStep === 3 && !filters.pasture) ||
                (currentStep === 4 && !filters.frequency) ||
                (currentStep === 5 && !filters.cochoType)
              }
              onClick={() => setCurrentStep((prev) => Math.min(6, prev + 1))}
              className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 disabled:bg-gray-100 disabled:text-gray-300 px-4 py-2 rounded-xl transition duration-200 cursor-pointer"
            >
              Avançar &rarr;
            </button>
          ) : (
            <button
              onClick={handleReset}
              className="text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 px-4 py-2 rounded-xl transition duration-200 cursor-pointer"
            >
              Limpar Filtros
            </button>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: Real-time matched products & AI Recommendation result */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        
        {/* Real-time filters block */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs">
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center justify-between">
            <span>Produtos Filtrados no Raciocínio</span>
            <span className="bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 border border-emerald-100 rounded-md font-mono">
              {filteredProducts.length} encontrados
            </span>
          </h4>

          <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1" id="realtime-filtered-products">
            {filteredProducts.length > 0 ? (
              filteredProducts.map(prod => (
                <div 
                  key={prod.id} 
                  className="p-3 border border-gray-50 bg-gray-50/50 hover:bg-emerald-50/20 hover:border-emerald-100 rounded-xl transition duration-200 text-xs"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-800">{prod.name}</span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-sm uppercase bg-emerald-100 text-emerald-800 font-mono">
                      {prod.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">
                    {prod.description}
                  </p>
                  
                  {/* Indicators for safety/attributes */}
                  <div className="flex gap-3 text-[10px] text-gray-400 mt-2 font-mono">
                    <span className={prod.hasUrea ? "text-amber-600 font-medium" : "text-emerald-600"}>
                      Uréia: {prod.hasUrea ? "Sim (Requer Cobertura)" : "Não (Seguro)"}
                    </span>
                    {prod.hasFatorP && (
                      <span className="text-emerald-700 font-bold flex items-center gap-0.5">
                        Fator P ✔
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center border border-dashed border-gray-200 rounded-xl text-gray-400 text-xs">
                <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                Nenhum produto atende a essa combinação de alta performance sob as restrições atuais. Tente ampliar o espaçamento de cocho linear disponível ou mudar a frequência de salga para diariamente.
              </div>
            )}
          </div>
        </div>

        {/* Dual-Tab Panel: AI Recommendation & AI Chat Assistant */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-xs overflow-hidden flex-1 flex flex-col min-h-[500px]">
          {/* Tab headers */}
          <div className="bg-emerald-950 px-4 pt-3 text-white flex justify-between items-end border-b border-emerald-900">
            <div className="flex space-x-1.5">
              <button
                onClick={() => setRightTab("recommendation")}
                className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition duration-200 cursor-pointer flex items-center gap-1.5 ${
                  rightTab === "recommendation"
                    ? "bg-white text-emerald-950 shadow-xs"
                    : "text-emerald-300 hover:text-white hover:bg-emerald-900/30"
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Recomendação de IA</span>
              </button>
              <button
                onClick={() => setRightTab("chat")}
                className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition duration-200 cursor-pointer flex items-center gap-1.5 ${
                  rightTab === "chat"
                    ? "bg-white text-emerald-950 shadow-xs"
                    : "text-emerald-300 hover:text-white hover:bg-emerald-900/30"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Ajuda no Uso (Chat)</span>
              </button>
            </div>
            <span className="text-[10px] text-emerald-400 font-bold font-mono pb-2.5 uppercase tracking-wider hidden sm:inline">
              Parecer Técnico
            </span>
          </div>

          <div className="p-5 flex-1 overflow-y-auto space-y-4 text-gray-700 select-text flex flex-col justify-between min-h-[420px]">
            {rightTab === "recommendation" ? (
              <div className="flex-1 flex flex-col justify-between" id="recommendation-result-output">
                {isGenerating ? (
                  <div className="h-full flex flex-col items-center justify-center py-12 text-center space-y-4 flex-1">
                    <div className="relative">
                      <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
                      <Sparkles className="w-5 h-5 text-emerald-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                    </div>
                    <div className="space-y-1.5 max-w-sm">
                      <p className="text-sm font-bold text-gray-800">Processando Parecer Técnico...</p>
                      <p className="text-xs text-gray-500 font-mono animate-pulse">
                        {LOADING_STEPS[loadingTextIndex]}
                      </p>
                    </div>
                  </div>
                ) : recommendationResult ? (
                  <div className="space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Meta Header */}
                      <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-xs flex justify-between text-gray-500 mb-4">
                        <span>Parecer Técnico #PX-{Math.floor(1000 + Math.random() * 9000)}</span>
                        <span>Mapeado com Sucesso</span>
                      </div>

                      <div className="prose prose-sm max-w-none text-gray-800 font-sans">
                        {renderFormattedRecommendation(recommendationResult)}
                      </div>

                      {/* Ready message / WhatsApp Copy Section */}
                      {recommendationResult && (
                        <div className="mt-6 border-t border-dashed border-gray-100 pt-5">
                          <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4">
                            <div className="flex items-center justify-between mb-2">
                              <h5 className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                                <MessageSquare className="w-4 h-4 text-emerald-700" />
                                Mensagem Pronta para o Cliente (WhatsApp / CRM)
                              </h5>
                              <button
                                onClick={() => {
                                  const whatsappMsg = buildWhatsAppMessage(recommendationResult, filters);
                                  navigator.clipboard.writeText(whatsappMsg);
                                  setCopiedText(true);
                                  setTimeout(() => setCopiedText(false), 2000);
                                }}
                                className="text-[10px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2.5 py-1 rounded-md flex items-center gap-1 cursor-pointer transition"
                              >
                                {copiedText ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                <span>{copiedText ? "Copiado!" : "Copiar Texto"}</span>
                              </button>
                            </div>
                            <p className="text-xs text-gray-700 bg-white border border-emerald-50 rounded-lg p-3 whitespace-pre-wrap font-sans italic leading-relaxed shadow-xs">
                              {buildWhatsAppMessage(recommendationResult, filters)}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Linking to CRM block */}
                      <div className="mt-4 bg-gray-50/50 border border-gray-100 rounded-xl p-4">
                        <h5 className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
                          Vincular esta recomendação ao CRM de Produtores
                        </h5>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <select
                            value={selectedClientId}
                            onChange={(e) => setSelectedClientId(e.target.value)}
                            className="flex-1 bg-white border border-gray-200 text-xs rounded-xl px-3 py-2 text-gray-700 focus:border-emerald-500 focus:outline-hidden"
                          >
                            <option value="">-- Selecione um Produtor do CRM --</option>
                            {clients.map(c => (
                              <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                          </select>
                          <button
                            onClick={handleLinkToClient}
                            disabled={!selectedClientId || isLinking}
                            className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-white text-xs font-bold px-4 py-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs shrink-0"
                          >
                            {isLinking ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <UserCheck className="w-3.5 h-3.5" />
                            )}
                            <span>{linkSuccess ? "Vinculado com Sucesso!" : "Vincular & Salvar"}</span>
                          </button>
                        </div>
                        {linkSuccess && (
                          <p className="text-[11px] text-emerald-700 mt-2 font-semibold flex items-center gap-1 bg-emerald-50 border border-emerald-100 rounded-lg px-2.5 py-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> O diagnóstico e a mensagem foram salvos na ficha do produtor no Firebase Firestore!
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Invite to Chat CTA */}
                    <div className="mt-6 bg-emerald-50 border border-emerald-100/70 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div className="text-left">
                        <h5 className="text-xs font-bold text-emerald-950 flex items-center gap-1">
                          <HelpCircle className="w-3.5 h-3.5 text-emerald-700" />
                          Dúvida no Uso do Suplemento?
                        </h5>
                        <p className="text-[10px] text-emerald-700 mt-0.5">
                          Tire dúvidas sobre período de adaptação de uréia, chuvas, espaçamento de cochos e segurança alimentar do lote.
                        </p>
                      </div>
                      <button
                        onClick={() => setRightTab("chat")}
                        className="w-full sm:w-auto shrink-0 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition shadow-xs cursor-pointer"
                      >
                        Perguntar à IA
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center py-16 text-center text-gray-400 space-y-3 flex-1">
                    <BookOpen className="w-10 h-10 text-gray-300" />
                    <div>
                      <h5 className="text-sm font-bold text-gray-700">Relatório da Recomendação</h5>
                      <p className="text-xs text-gray-400 max-w-xs mx-auto mt-1 leading-relaxed">
                        Responda o fluxograma interativo à esquerda e clique em <strong>Gerar Parecer de IA</strong> para obter um diagnóstico de nutrição animal com os produtos PREMIX.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 flex flex-col h-full justify-between min-h-[400px]" id="chat-tab-container">
                {/* Chat Messages */}
                <div className="space-y-3.5 max-h-[290px] overflow-y-auto mb-4 pr-1 scroll-smooth" id="chat-messages-scroller">
                  {chatMessages.map((msg, index) => (
                    <div 
                      key={index} 
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs shadow-xs ${
                        msg.role === "user" 
                          ? "bg-emerald-600 text-white rounded-br-none" 
                          : "bg-gray-100 text-gray-800 rounded-bl-none"
                      }`}>
                        <div className="whitespace-pre-line leading-relaxed">
                          {msg.content}
                        </div>
                      </div>
                    </div>
                  ))}
                  {isChatSending && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 rounded-2xl rounded-bl-none px-4 py-3 text-xs text-gray-500 shadow-xs flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                        <span className="font-mono text-[10px]">Analisando fisiologia ruminal...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick Prompts */}
                <div className="mb-4">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Sugestões de Dúvidas Técnicas:</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => handleSendChatMessage("Como fazer o protocolo de adaptação à uréia?")}
                      disabled={isChatSending}
                      className="text-[10px] bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold px-2.5 py-1.5 rounded-lg border border-emerald-100/60 transition cursor-pointer text-left"
                    >
                      Adaptação de Uréia
                    </button>
                    <button
                      onClick={() => handleSendChatMessage("Qual o espaçamento correto de cocho para proteinado?")}
                      disabled={isChatSending}
                      className="text-[10px] bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold px-2.5 py-1.5 rounded-lg border border-emerald-100/60 transition cursor-pointer text-left"
                    >
                      Espaço de Cocho
                    </button>
                    <button
                      onClick={() => handleSendChatMessage("Qual o risco de chuva no cocho com uréia?")}
                      disabled={isChatSending}
                      className="text-[10px] bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold px-2.5 py-1.5 rounded-lg border border-emerald-100/60 transition cursor-pointer text-left"
                    >
                      Perigo de Chuva
                    </button>
                    <button
                      onClick={() => handleSendChatMessage("Como o aditivo Fator P ajuda a engordar o boi?")}
                      disabled={isChatSending}
                      className="text-[10px] bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold px-2.5 py-1.5 rounded-lg border border-emerald-100/60 transition cursor-pointer text-left"
                    >
                      Ação do Fator P
                    </button>
                  </div>
                </div>

                {/* Chat Input */}
                <div className="flex gap-2 border-t border-gray-100 pt-3">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleSendChatMessage();
                      }
                    }}
                    placeholder="Tire dúvidas sobre os suplementos..."
                    disabled={isChatSending}
                    className="flex-1 bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white focus:outline-hidden text-xs rounded-xl px-4 py-2 transition text-gray-800"
                  />
                  <button
                    onClick={() => handleSendChatMessage()}
                    disabled={!chatInput.trim() || isChatSending}
                    className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white rounded-xl px-4 flex items-center justify-center transition cursor-pointer shadow-xs"
                    title="Enviar dúvida"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
    </div>
  );
}
