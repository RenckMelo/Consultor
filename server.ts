import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { OpenAI } from "openai";
import dotenv from "dotenv";
import { PREMIX_PRODUCTS, PremixProduct } from "./src/premixProducts.js";

// Type for OpenAI chat messages (avoiding import issues)
type ChatMessageParam = {
  role: "system" | "user" | "assistant";
  content: string | null;
  name?: string;
};

// Load environment variables
dotenv.config();

const _filename = typeof __filename !== "undefined" ? __filename : (typeof import.meta !== "undefined" && import.meta.url ? fileURLToPath(import.meta.url) : "");
const _dirname = typeof __dirname !== "undefined" ? __dirname : path.dirname(_filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize NVIDIA NIM Client (OpenAI-compatible)
// Uses saved config from admin panel, falls back to environment variables
function getNvidiaNimClient(): OpenAI {
  // Priority: 1) Saved admin config, 2) Environment variables, 3) Mock
  const apiKey = currentNimConfig?.apiKey || process.env.NVIDIA_NIM_API_KEY;
  const baseURL = currentNimConfig?.baseUrl || process.env.NVIDIA_NIM_BASE_URL || "https://integrate.api.nvidia.com/v1";
  const model = currentNimConfig?.model || process.env.NVIDIA_NIM_MODEL || "nvidia/nemotron-3-ultra";
  
  // Update global model constant if config has different model
  if (currentNimConfig?.model) {
    // Note: NVIDIA_MODEL is const, but we pass model dynamically in calls
  }
  
  if (!apiKey) {
    console.warn("NVIDIA NIM API Key not configured. AI advisor will use fallback logic.");
  }
  
  return new OpenAI({
    apiKey: apiKey || "MOCK_KEY",
    baseURL: baseURL,
    defaultHeaders: {
      'User-Agent': 'premix-agro-advisor/2.5',
    }
  });
}

// Best model for technical reasoning: Nemotron 3 Ultra (can be overridden by admin config)
const NVIDIA_MODEL = "nvidia/nemotron-3-ultra";
// Alternative: "meta/llama-3.1-405b-instruct" or "nvidia/nemotron-4-340b-instruct"

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString(), ai: "NVIDIA NIM" });
});

// Endpoint to fetch the product catalog
app.get("/api/products", (req, res) => {
  res.json(PREMIX_PRODUCTS);
});

// ==========================================
// ADMIN AI CONFIG ENDPOINTS
// ==========================================

interface NvidiaNimConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

// In-memory config (also persisted to localStorage on client)
let currentNimConfig: NvidiaNimConfig | null = null;

app.post("/api/admin/ai-config", (req, res) => {
  try {
    const { apiKey, baseUrl, model } = req.body as NvidiaNimConfig;
    
    if (!apiKey || !apiKey.trim()) {
      res.status(400).json({ error: "API Key é obrigatória" });
      return;
    }

    currentNimConfig = {
      apiKey: apiKey.trim(),
      baseUrl: baseUrl?.trim() || "https://integrate.api.nvidia.com/v1",
      model: model?.trim() || "nvidia/nemotron-3-ultra"
    };

    res.json({ success: true, message: "Configuração salva", config: currentNimConfig });
  } catch (e) {
    console.error("Error saving AI config:", e);
    res.status(500).json({ error: "Erro ao salvar configuração" });
  }
});

app.get("/api/admin/ai-config", (req, res) => {
  res.json({ 
    configured: !!currentNimConfig,
    config: currentNimConfig ? {
      ...currentNimConfig,
      apiKey: currentNimConfig.apiKey.substring(0, 12) + "..." + currentNimConfig.apiKey.slice(-4)
    } : null
  });
});

app.post("/api/admin/test-ai", async (req, res) => {
  try {
    const { apiKey, baseUrl, model } = req.body as NvidiaNimConfig;
    
    if (!apiKey || !apiKey.trim()) {
      res.status(400).json({ success: false, error: "API Key não fornecida" });
      return;
    }

    const client = new OpenAI({
      apiKey: apiKey.trim(),
      baseURL: baseUrl?.trim() || "https://integrate.api.nvidia.com/v1",
      defaultHeaders: { 'User-Agent': 'premix-agro-advisor/2.5-test' }
    });

    const testModel = model?.trim() || "nvidia/nemotron-3-ultra";
    
    const completion = await client.chat.completions.create({
      model: testModel,
      messages: [
        { role: "system", content: "Você é um assistente de teste. Responda apenas: 'Conexão NVIDIA NIM OK - Premix Agro Advisor'" },
        { role: "user", content: "Teste de conexão" }
      ],
      temperature: 0.1,
      max_tokens: 50,
    });

    const testResponse = completion.choices[0]?.message?.content || "";
    
    res.json({ 
      success: true, 
      model: testModel,
      testResponse 
    });
  } catch (e: any) {
    console.error("AI test error:", e);
    res.status(500).json({ 
      success: false, 
      error: e.message || "Falha na conexão com NVIDIA NIM" 
    });
  }
});

// ==========================================
// ZOOTECNIC FILTERING ALGORITHM (Shared Logic)
// ==========================================

interface AdvisorFilters {
  atividade: "cria" | "recria" | "engorda";
  objetivo: "mantenca" | "pequenos_ganhos" | "medios_ganhos" | "grandes_ganhos";
  pasture: "verde_alta" | "seco_alta" | "seco_baixa";
  frequency: "diariamente" | "2x_semana" | "3x_semana";
  cochoType: "mineral" | "ureiado" | "proteinado" | "proteico_energetico";
  previousYearPerception?: string;
}

/**
 * Core filtering logic - matches products to producer's reality
 * This is the SINGLE SOURCE OF TRUTH for filtering, used by both client and server
 */
function filterProductsByFilters(filters: AdvisorFilters): PremixProduct[] {
  const { atividade, objetivo, pasture, frequency, cochoType } = filters;
  
  return PREMIX_PRODUCTS.filter(product => {
    // 1. Activity match (cria, recria, engorda)
    const matchesAtividade = product.objective.includes(atividade);
    
    // 2. Performance objective match
    const matchesObjetivo = product.performanceObjective.includes(objetivo);
    
    // 3. Pasture condition match
    const matchesPasture = product.pasture.includes(pasture);
    
    // 4. Cocho spacing constraints - CRITICAL FOR SAFETY
    let matchesCochoType = true;
    if (cochoType === "mineral") {
      // 4cm: Only mineral/aditivado WITHOUT urea (safe for uncovered, intermittent)
      matchesCochoType = (product.category === "mineral" || product.category === "aditivado") && !product.hasUrea;
    } else if (cochoType === "ureiado") {
      // 8cm: Mineral/aditivado WITH urea allowed (for dry season urea supplements)
      matchesCochoType = product.category === "mineral" || product.category === "aditivado";
    } else if (cochoType === "proteinado") {
      // 10-15cm: Mineral, aditivado, proteico (medium consumption)
      matchesCochoType = product.category === "mineral" || product.category === "aditivado" || product.category === "proteico";
    } else if (cochoType === "proteico_energetico") {
      // 30cm: ALL categories including energetico and confinamento (high consumption)
      matchesCochoType = true; // All categories allowed
    }
    
    // 5. Feeding frequency constraints - CRITICAL FOR SAFETY
    let matchesFrequency = true;
    if (frequency === "2x_semana" || frequency === "3x_semana") {
      // Intermittent feeding: ONLY mineral/aditivado (low consumption, self-limiting)
      matchesFrequency = product.category === "mineral" || product.category === "aditivado";
    }
    // "diariamente" allows all categories
    
    return matchesAtividade && matchesObjetivo && matchesPasture && matchesCochoType && matchesFrequency;
  });
}

/**
 * Intelligent fallback: when strict filter returns empty, relax constraints progressively
 * Priority: Activity + Pasture (most critical for biological correctness)
 */
function getFallbackProducts(filters: AdvisorFilters): PremixProduct[] {
  const { atividade, pasture } = filters;
  
  // Level 1: Match activity AND pasture (biologically essential)
  let fallback = PREMIX_PRODUCTS.filter(p => 
    p.objective.includes(atividade) && p.pasture.includes(pasture)
  );
  
  if (fallback.length > 0) return fallback;
  
  // Level 2: Match activity only
  fallback = PREMIX_PRODUCTS.filter(p => p.objective.includes(atividade));
  if (fallback.length > 0) return fallback;
  
  // Level 3: Return all (should never happen)
  return PREMIX_PRODUCTS;
}

/**
 * Selects the BEST single product recommendation from filtered list
 * Based on zootecnic priority rules for the given scenario
 */
function selectBestProduct(filtered: PremixProduct[], filters: AdvisorFilters): PremixProduct | null {
  if (filtered.length === 0) return null;
  
  const { atividade, objetivo, pasture, cochoType, frequency } = filters;
  
  // Priority scoring for each product
  const scored = filtered.map(product => {
    let score = 0;
    
    // Base score: Fator P products get priority (superior technology)
    if (product.hasFatorP) score += 100;
    
    // Category alignment with cocho type
    if (cochoType === "mineral" && product.category === "aditivado" && !product.hasUrea) score += 50;
    if (cochoType === "ureiado" && product.hasUrea) score += 50;
    if (cochoType === "proteinado" && product.category === "proteico") score += 50;
    if (cochoType === "proteico_energetico" && product.category === "energetico") score += 50;
    if (cochoType === "proteico_energetico" && product.category === "confinamento") score += 50;
    
    // Dry season specific: urea products for seco_alta
    if (pasture === "seco_alta" && product.hasUrea && objetivo !== "mantenca") score += 30;
    if (pasture === "seco_alta" && objetivo === "mantenca" && product.hasUrea) score += 40;
    
    // Wet season: non-urea preferred for verde_alta
    if (pasture === "verde_alta" && !product.hasUrea) score += 20;
    
    // Cria: prioritize reproduction-specific products
    if (atividade === "cria" && product.objective.includes("cria") && product.category !== "proteico") score += 25;
    
    // Engorda: prioritize weight gain products
    if (atividade === "engorda" && (product.category === "proteico" || product.category === "energetico")) score += 30;
    
    // Frequency alignment
    if (frequency !== "diariamente" && (product.category === "mineral" || product.category === "aditivado")) score += 20;
    
    return { product, score };
  });
  
  scored.sort((a, b) => b.score - a.score);
  return scored[0].product;
}

// ==========================================
// ANTI-HALLUCINATION VALIDATION
// ==========================================

// Build set of valid product names for validation (module level)
const validProductNames = new Set(PREMIX_PRODUCTS.map(p => p.name.toLowerCase()));

/**
 * Validates AI response for hallucinated product names
 * Returns { valid: boolean, invalidProducts: string[] }
 */
function validateAIResponse(text: string): { valid: boolean; invalidProducts: string[] } {
  const invalidProducts: string[] = [];
  const textLower = text.toLowerCase();
  
  // Common hallucination patterns to check
  const hallucinationPatterns = [
    /psai\s+seca(?!\s+fator\s*p)/gi,
    /psai\s+aguas(?!\s+fator\s*p)/gi,
    /psai\s+extra(?!\s+fator\s*p)/gi,
    /psai\s+prime(?!\s+fator\s*p)/gi,
    /ração\s+16%(?!\s+fator\s*p)/gi,
    /ração\s+18%(?!\s+fator\s*p)/gi,
    /ração\s+tip(?!\s+fator\s*p)/gi,
    /ração\s+bovinos\s+16%(?!\s+fator\s*p)/gi,
    /ração\s+bovinos\s+18%(?!\s+fator\s*p)/gi,
    /proteína\s+200/gi,
    /protene\s+200(?!.*next\s*mc)/gi,
    /fant[áa]stico(?!\s+fator\s*p)/gi,
    /campo\s+seca(?!\s+fator\s*p)/gi,
    /campo\s+extra(?!\s+fator\s*p)/gi,
    /campo\s+aguas(?!\s+fator\s*p)/gi,
    /premiphos\s+(?!monta|recria|engorda|cria|ilp)/gi,
    /ph[óo]s\s+\d+(?!.*20a)/gi,
  ];
  
  for (const pattern of hallucinationPatterns) {
    const matches = textLower.match(pattern);
    if (matches) {
      invalidProducts.push(...matches.map(m => m.trim()));
    }
  }
  
  // Also check for any product-like terms that aren't in the valid set
  const boldProducts = text.match(/\*\*([^*]+)\*\*/g) || [];
  for (const bp of boldProducts) {
    const productName = bp.replace(/\*\*/g, '').trim();
    if (productName.length > 3 && 
        (productName.match(/\d/) || productName.toLowerCase().includes('fator') || productName.toLowerCase().includes('psai') || productName.toLowerCase().includes('ração') || productName.toLowerCase().includes('campo') || productName.toLowerCase().includes('premiphos') || productName.toLowerCase().includes('phós') || productName.toLowerCase().includes('araguaia') || productName.toLowerCase().includes('conversor') || productName.toLowerCase().includes('ureia') || productName.toLowerCase().includes('mineral maior') || productName.toLowerCase().includes('nitrogenado') || productName.toLowerCase().includes('protene'))) {
      const isValid = Array.from(validProductNames).some(vpn => 
        vpn.includes(productName.toLowerCase().substring(0, 10)) || 
        productName.toLowerCase().includes(vpn.substring(0, 10))
      );
      if (!isValid) {
        invalidProducts.push(productName);
      }
    }
  }
  
  return {
    valid: invalidProducts.length === 0,
    invalidProducts: [...new Set(invalidProducts)]
  };
}

// ==========================================
// PROMPT ENGINEERING FOR NVIDIA NIM
// ==========================================

function buildSystemPrompt(filters: AdvisorFilters, matchedProducts: PremixProduct[], bestProduct: PremixProduct | null): string {
  const { atividade, objetivo, pasture, frequency, cochoType, previousYearPerception } = filters;
  
  const atividadeLabel = atividade === "cria" ? "Cria (matrizes, reprodução, bezerros)" : 
                        atividade === "recria" ? "Recria (novilhas/garrotes em crescimento)" : 
                        "Engorda (terminação de bois para abate)";
  
  const objetivoLabel = objetivo === "mantenca" ? "Mantença (evitar perda de peso, manter escore corporal)" :
                       objetivo === "pequenos_ganhos" ? "Pequenos Ganhos (ganho leve 100-300g/dia)" :
                       objetivo === "medios_ganhos" ? "Médios Ganhos (ganho moderado 300-600g/dia)" :
                       "Grandes Ganhos (terminação rápida, >600g/dia)";
  
  const pastureLabel = pasture === "verde_alta" ? "Pasto verde abundante (Período chuvoso/águas - boa massa e proteína, alta umidade)" :
                      pasture === "seco_alta" ? "Pasto seco com Muita Bucha (capim seco abundante, fibroso lignificado, massa disponível)" :
                      "Pasto seco com Pouca Bucha (escassez extrema/pasto degradado/terra batida)";
  
  const frequencyLabel = frequency === "diariamente" ? "Diariamente (abastecimento constante todos os dias)" :
                        frequency === "2x_semana" ? "Duas vezes por semana (manejo espaçado)" :
                        "Três vezes por semana (manejo intermediário)";
  
  const cochoLabel = cochoType === "mineral" ? "Espaço para Sal Mineral (4 cm lineares por animal)" :
                    cochoType === "ureiado" ? "Espaço para Ureiado (8 cm lineares por animal)" :
                    cochoType === "proteinado" ? "Espaço para Proteinado / Adensado (10 a 15 cm lineares por animal)" :
                    "Espaço para Proteico Energético e Ração (30 cm lineares por animal)";

  // Build complete catalog context for the AI
  const completeCatalogContext = PREMIX_PRODUCTS.map(p => {
    return `- **${p.name}** (id: "${p.id}", categoria: ${p.category.toUpperCase()}): ${p.description}. Benefícios: ${p.benefits.join(", ")}. Recomendação de manejo: ${p.recommendationNote}. Contém Uréia: ${p.hasUrea ? "Sim" : "Não"}. Contém Fator P: ${p.hasFatorP ? "Sim" : "Não"}.`;
  }).join("\n");

  // Matched products summary
  const matchedContext = matchedProducts.length > 0 
    ? matchedProducts.map(p => `- ${p.name} (${p.category}) - Uréia: ${p.hasUrea ? "Sim" : "Não"} - Fator P: ${p.hasFatorP ? "Sim" : "Não"}`).join("\n")
    : "Nenhum produto passa nos filtros restritivos de segurança.";

  const bestProductContext = bestProduct
    ? `**Produto Mais Adequado Identificado pelo Algoritmo**: ${bestProduct.name} (${bestProduct.category}) - ${bestProduct.description}. Consumo: ${bestProduct.recommendationNote}`
    : "**Nenhum produto ideal identificado - Usar lógica de fallback**";

  return `Você é um Zootecnista sênior e consultor de nutrição animal especialista da PREMIX, marca renomada de nutrição animal sustentável.
Sua missão é dar uma recomendação técnica brilhante, extremamente meticulosa, profissional e cientificamente embasada para um produtor pecuarista (fazendeiro).

O produtor forneceu as seguintes informações sobre o lote, pastagem e infraestrutura de cocho da fazenda:
- **Atividade do Lote**: ${atividadeLabel}
- **Objetivo de Desempenho**: ${objetivoLabel}
- **Condição do Pasto**: ${pastureLabel}
- **Frequência de Salga/Abastecimento**: ${frequencyLabel}
- **Estrutura de Cocho (Espaçamento Linear por Animal)**: ${cochoLabel}
- **Percepção sobre o produto do ano passado**: ${previousYearPerception || "Não informado / Primeiro uso"}

### PRODUTOS FILTRADOS PELO ALGORITMO DE SEGURANÇA (${matchedProducts.length} produtos compatíveis):
${matchedContext}

${bestProductContext}

### CATÁLOGO COMPLETO DE PRODUTOS OFICIAIS PREMIX DISPONÍVEIS:
${completeCatalogContext}

---

### MATRIZ DE DECISÃO ZOOTÉCNICA DA PREMIX (DIRETRIZES TÉCNICAS OBRIGATÓRIAS):

1. **REGRAS PARA A SECA (PERÍODO DE ESTIAGEM - pasture = seco_alta/seco_baixa)**:
   - **Mantença (Manter Peso)**: Utilizar suplementos **Ureiados (10% a 27% de Uréia)**. Aumentar a concentração de uréia quanto menor for a qualidade do pasto e do solo (ex: áreas mais arenosas/fracas necessitam de maior porcentagem de uréia, como Ureia 20 e Ureia 27 para manter a flora ruminal ativa).
   - **Pequenos Ganhos**: Utilizar **Proteinados** ou **Adensados**:
     * **Adensado**: Campo Cromo Águas 200 ou Araguaia Cromo Águas Vaca (fêmeas/vacas têm maior exigência mineral e necessitam do suporte de cromo).
     * **Proteinado**: Campo 30, Campo 30 Fator P, Protene 300 Next MC. Se região de seca muito rigorosa/prolongada, elevar concentração indicando Campo Seca Fator P ou Campo 50 Fator P.
   - **Médios Ganhos**: Utilizar **Campo Extra** ou **Campo Extra Fator P** (alto consumo, proteína verdadeira + Fator P).
   - **Grandes Ganhos**: Utilizar **Fantástico Fator P** ou **PRÓ-DDG** (excelente posicionamento de preço e custo-benefício por arroba produzida).
   - **Terminação Intensa (Maiores Ganhos)**: Utilizar **Ração de Confinamento** (orientar fornecimento de 1,0% a 1,6% do PV/dia) - REQUER cocho 30cm e fornecimento diário.

2. **REGRAS PARA AS ÁGUAS (pasture = verde_alta)**:
   - **Mantença/Pequenos Ganhos**: Minerais aditivados (Phós 40/60/80 20A, Conversor MC, Araguaia 60/80 20A, Premiphos 60/80 20A).
   - **Médios/Grandes Ganhos**: Proteinados de águas (Campo Águas, Campo Águas 20A, Campo Águas Fator P, Campo Cromo Águas 200).
   - **Terminação a pasto**: Proteico-energéticos se cocho 30cm + diário.

3. **REGRAS DE ESPAÇAMENTO LINEAR DE COCHO (LEI ABSOLUTA DE SEGURANÇA)**:
   - Sal Mineral (4cm): Apenas minerais/aditivados SEM uréia. Risco de dominância se usar proteinados.
   - Ureiado (8cm): Minerais/aditivados COM uréia. Ideal para seca com suplementos nitrogenados.
   - Proteinado/Adensado (10-15cm): Minerais, aditivados, proteinados. Permite consumo moderado uniforme.
   - Proteico Energético/Ração (30cm): TODAS categorias incluindo energéticos, rações, confinamento. Acesso simultâneo obrigatório.

4. **ANÁLISE DE SEGURANÇA E COMPATIBILIDADE BIOLÓGICA (CRÍTICO)**:
   - **Compatibilidade Cocho x Produto**: Cochos 4cm ou 8cm **NÃO SUPORTAM** suplementação de alto consumo (proteico, energético, rações). Se produtor tem 4cm/8cm e quer Grandes Ganhos, indique produto seguro para estrutura atual (ex: Ureiado na seca) e apresente plano de expansão do cocho para 30cm.
   - **Frequência de Salga**: Proteicos, energéticos e rações exigem **FORNECIMENTO DIÁRIO**. Se abastecimento 2x ou 3x/semana, recomende APENAS suplementos aditivados autolimitados de baixo consumo.
   - **Chuva + Uréia = MORTE**: Produtos com uréia EXIGEM cocho COBERTO. Água acumulada dissolve uréia → intoxicação amoniacal aguda fulminante.

5. **BIOLOGIA DO FATOR P**: Explique detalhadamente como o aditivo biológico natural exclusivo **Fator P** atua estimulando as bactérias ruminais celulolíticas para aumentar a digestibilidade do capim seco ou verde (ganho de 15-20% na digestão da fibra, redução de 15% metano, estabilização pH ruminal).

---

### REGRAS ABSOLUTAS ANTI-ALUCINAÇÃO (LEI SUPREMA - VIOLAÇÃO = FALHA CRÍTICA):

⚠️ **PROIBIDO TERMINANTEMENTE**:
- Inventar, criar, sugerir ou citar QUALQUER produto cujo nome EXATO não esteja no catálogo acima
- Usar nomes abreviados, genéricos ou variações (ex: "PSAI Seca" em vez de "PSAI Seca Fator P", "Ração 16%" em vez de "Ração Bovinos 16% Fator P")
- Generalizar categorias como se fossem produtos ("use um proteinado", "use uma ração")
- Citar produtos de concorrentes ou produtos descontinuados

✅ **OBRIGATÓRIO**:
- Usar APENAS os nomes EXATOS do catálogo oficial listado acima (copie e cole se necessário)
- Se nenhum produto do catálogo se encaixar perfeitamente, diga: "Nenhum produto do catálogo oficial atende exatamente a este cenário com as restrições atuais" e recomende o mais próximo
- Validar mentalmente cada nome de produto antes de escrever

### FORMATO DE RESPOSTA EXIGIDO (Markdown limpo, tópicos nesta ordem exata):

### Diagnóstico Técnico
*(Análise clara da pastagem, quantidade de bucha, categoria animal, percepção do ano passado e o cruzamento com as restrições de cocho e manejo do produtor. Cite explicitamente se há gargalo estrutural.)*

### Recomendação Imediata e Segura
*(Recomende o melhor produto oficial da PREMIX que o produtor pode colocar no cocho HOJE com total segurança, alinhado à Matriz da Seca/Águas, informando consumo esperado e ganho estimado. Use APENAS nomes exatos do catálogo. Formato: **Nome Exato do Produto** - Justificativa, Consumo, Desempenho.)*

### Rota de Alta Performance (Plano de Evolução)
*(Se houver gargalos estruturais de cocho ou frequência, explique qual produto Premix de alta performance ele poderá utilizar se expandir o cocho para 10-15cm ou 30cm e fornecer diariamente. Use APENAS nomes exatos do catálogo. Se já está no máximo, diga que setup está otimizado.)*

### Mecanismo de Ação do Fator P
*(Explique cientificamente a ação biológica do aditivo no rúmen do animal - bactérias celulolíticas, pH, metano, digestibilidade fibra.)*

### Dicas Práticas de Manejo no Campo
*(Forneça 3 orientações práticas sêniores: 1) Adaptação uréia 7 dias, 2) Leitura diária de cocho, 3) Monitoramento fezes score fecal. Adapte para o cenário específico.)*

### Conclusão do Atendimento
*(Síntese final muito profissional e sucinta consolidando os principais pontos para o sucesso do produtor.)*

### Mensagem Pronta para Envio (WhatsApp / CRM)
*(Gere uma mensagem extremamente cordial, clara, sucinta e profissional para envio direto pelo WhatsApp do cliente contendo a indicação do produto, consumo e saudação Premix.)*`;
}

// ==========================================
// FALLBACK LOGIC (When AI unavailable)
// ==========================================

function generateFallbackRecommendation(filters: AdvisorFilters, matchedProducts: PremixProduct[], bestProduct: PremixProduct | null): string {
  const { atividade, objetivo, pasture, frequency, cochoType, previousYearPerception } = filters;
  
  const pastoTxt = pasture === "verde_alta" 
    ? "pastagens verdes abundantes de período chuvoso (águas). O capim possui boa proteína, mas alta umidade e taxa de passagem ruminal rápida."
    : pasture === "seco_alta" 
      ? "pastagens maduras e secas abundantes de inverno. O capim é altamente fibroso, lignificado e carece de nitrogênio solúvel para manter a microbiota ativa."
      : "escassa e degradada (terra batida). Não há suporte físico para pastejo eficiente.";

  const temGargaloCocho = (cochoType === "mineral" || cochoType === "ureiado") && 
                          (objetivo === "medios_ganhos" || objetivo === "grandes_ganhos");
  const temGargaloFrequencia = (frequency === "2x_semana" || frequency === "3x_semana") && 
                               (objetivo === "medios_ganhos" || objetivo === "grandes_ganhos");

  let diagnostico = `O rebanho de **${atividade.toUpperCase()}** está sob condições de **${pastoTxt}** O produtor deseja obter **${objetivo.replace("_", " ").toUpperCase()}**. Contudo, analisando a infraestrutura atual, identificamos restrições importantes: `;
  
  if (cochoType === "mineral") {
    diagnostico += `o espaçamento de cocho de apenas **4 cm por animal** é adequado somente para suplementos minerais de baixíssimo consumo (sem uréia). `;
  } else if (cochoType === "ureiado") {
    diagnostico += `o espaçamento de cocho de **8 cm por animal** é ideal para minerais aditivados com uréia de baixo consumo no período seco. `;
  } else if (cochoType === "proteinado") {
    diagnostico += `o espaçamento de cocho de **10 a 15 cm por animal** comporta suplementação mineral, adensados e proteinados de consumo moderado de forma excelente. `;
  } else {
    diagnostico += `o espaçamento de cocho de **30 cm por animal** é excelente e comporta suplementos proteicos, energéticos e rações de alto consumo. `;
  }

  if (frequency !== "diariamente") {
    diagnostico += `a frequência de abastecimento intermitente (**${frequency.replace("_", " por ")}**) impede totalmente o fornecimento seguro de suplementos proteicos de médio ou alto consumo. `;
  } else {
    diagnostico += `o manejo de fornecimento diário é ideal e garante total segurança alimentar. `;
  }

  // Determine recommendation based on best product or scenario logic
  let recomendacaoImediata = "";
  let rotaAltaPerformance = "";

  if (pasture === "seco_baixa") {
    // Degraded pasture - need confinement/ration
    const rationProducts = PREMIX_PRODUCTS.filter(p => p.category === "confinamento" || p.category === "energetico");
    const rec = rationProducts[0] || bestProduct;
    recomendacaoImediata = rec 
      ? `**${rec.name}**
- **Justificativa**: Em pasto degradado (seco_baixa), a suplementação a pasto é ineficiente. A recomendação imediata é recolher os animais para semi-confinamento ou confinamento, utilizando ${rec.name} como concentrado completo e equilibrado de alta energia.
- **Desempenho**: Ganho de peso superior a 1,2 kg/dia com altíssima eficiência alimentar e rendimento de carcaça.`
      : "**Produto de confinamento recomendado** - Consulte catálogo para rações de terminação.";
    rotaAltaPerformance = "A rota de alta performance já é o confinamento/semi-confinamento com ração balanceada. Certifique-se de realizar uma adaptação de 14 dias com níveis crescentes de concentrado para evitar acidose lática ruminal.";
  } else if (cochoType === "mineral" || frequency !== "diariamente") {
    // Restricted infrastructure - safe low-consumption products only
    if (pasture === "seco_alta") {
      // Dry season with restricted infra - urea aditivado
      const ureaAditivado = PREMIX_PRODUCTS.find(p => p.hasUrea && p.category === "aditivado" && p.pasture.includes("seco_alta"));
      const rec = ureaAditivado || PREMIX_PRODUCTS.find(p => p.id === "ureia_10_20a") || bestProduct;
      recomendacaoImediata = rec
        ? `**${rec.name}**
- **Justificativa**: Como há gargalo estrutural (cocho de 4cm ou 8cm ou salga intermitente), o uso de um proteinado causaria dominância grave e risco de intoxicação. O ${rec.name} é um suplemento mineral aditivado com uréia segura autolimitada e aditivos funcionais que fornece o Nitrogênio Não Proteico necessário para as bactérias ruminais digerirem a fibra seca do capim no inverno, otimizando o pasto fibroso.
- **Consumo Esperado**: 80 a 120g por animal/dia.
- **Desempenho realista**: Mantença de peso ou pequenos ganhos (até 150g/dia), evitando a tradicional perda de peso da seca.`
        : "**Ureia 10 20A** - Suplemento mineral aditivado com uréia autolimitada para seca.";
    } else {
      // Wet season with restricted infra
      if (atividade === "cria") {
        const rec = PREMIX_PRODUCTS.find(p => p.id === "premiphos_monta_fatorp") || bestProduct;
        recomendacaoImediata = rec
          ? `**${rec.name}**
- **Justificativa**: Mineral aditivado específico para matrizes em reprodução a pasto verde. Excelente biodisponibilidade de Fósforo, ideal para cochos sem cobertura e salga intermitente nas águas, contendo o aditivo biológico Fator P.
- **Consumo Esperado**: 80 a 100g por fêmea/dia.
- **Desempenho realista**: Melhora nos índices reprodutivos (fertilidade, taxa de desmame) e bezerros mais pesados no desmame.`
          : "**Premiphos Monta Fator P** - Mineral aditivado para cria nas águas.";
      } else if (atividade === "recria") {
        const rec = PREMIX_PRODUCTS.find(p => p.id === "conversor_mc") || bestProduct;
        recomendacaoImediata = rec
          ? `**${rec.name}**
- **Justificativa**: Mineral aditivado para desenvolvimento de animais jovens (recria) a pasto verde chuvoso. Não contém uréia, sendo 100% seguro em cochos descobertos sob chuva intensa.
- **Consumo Esperado**: 70 a 90g por animal/dia.
- **Desempenho realista**: Desenvolvimento ósseo e muscular otimizado (ganhos de 350g a 450g/dia) pela maior conversão de fibra verde em peso.`
          : "**Conversor MC** - Mineral aditivado para recria nas águas.";
      } else {
        const rec = PREMIX_PRODUCTS.find(p => p.id === "phos_40_20a") || bestProduct;
        recomendacaoImediata = rec
          ? `**${rec.name}**
- **Justificativa**: Suplemento aditivado de baixo consumo específico para terminação de bovinos (engorda) a pasto verde nas águas, livre de uréia e seguro contra chuvas e manejo intermitente.
- **Consumo Esperado**: 80 a 100g por animal/dia.
- **Desempenho realista**: Potencializa o aproveitamento do capim verde chuvoso, gerando ganhos adicionais estáveis de 100g a 200g/dia além do ganho natural do pasto verde.`
          : "**Phós 40 20A** - Mineral aditivado para engorda nas águas.";
      }
    }

    let upgradeProduct = "";
    let upgradeSpace = "";
    if (pasture === "seco_alta") {
      const campoSecaFatorP = PREMIX_PRODUCTS.find(p => p.id === "campo_seca_fatorp");
      const campoExtraFatorP = PREMIX_PRODUCTS.find(p => p.id === "campo_extra_fatorp");
      upgradeProduct = `${campoSecaFatorP?.name || "Campo Seca Fator P"} (consumo moderado) ou ${campoExtraFatorP?.name || "Campo Extra Fator P"} (alto consumo)`;
      upgradeSpace = "10 cm (para Proteinado) ou 30 cm (para Proteico Energético)";
    } else {
      const campoAguasFatorP = PREMIX_PRODUCTS.find(p => p.id === "campo_aguas_fatorp");
      upgradeProduct = `${campoAguasFatorP?.name || "Campo Águas Fator P"} (consumo moderado)`;
      upgradeSpace = "10 cm (para Proteinado) ou 30 cm (para Proteico Energético)";
    }

    rotaAltaPerformance = `Seu objetivo de **${objetivo.replace("_", " ").toUpperCase()}** só será atingido com segurança e rentabilidade se você adequar sua infraestrutura:
1. **Amplie a área de cocho**: Expanda o espaçamento linear para pelo menos **${upgradeSpace}** por animal, evitando que animais dominantes inapropriados impeçam o rebanho de consumir o suplemento de forma uniforme.
2. **Abastecimento Diário**: Adote o fornecimento diário obrigatório.
3. **Uso de Cocho Coberto**: Lembre-se de cobrir os cochos para o fornecimento seguro de produtos com uréia na seca.
Cumpridas estas exigências, a recomendação de alta performance passa a ser o **${upgradeProduct}**, que elevará o Ganho Médio Diário (GMD) de forma expressiva para mais de 600g a 800g por dia.`;
  } else {
    // Good infrastructure (proteinado or proteico_energetico) + daily feeding
    if (pasture === "seco_alta") {
      if (objetivo === "grandes_ganhos" && atividade === "engorda") {
        const rec = PREMIX_PRODUCTS.find(p => p.id === "fantastico_fatorp") || bestProduct;
        recomendacaoImediata = rec
          ? `**${rec.name}**
- **Justificativa**: Suplemento proteico diferenciado com Fator P e consumo regulado biologicamente. Perfeito para o seu cocho largo e fornecimento diário. Fornece proteína de liberação lenta, uréia para digestão do capim fibroso e o aditivo Fator P para maximizar ganho de peso na seca.
- **Consumo Esperado**: 150 a 250g por animal/dia (consumo autolimitado).
- **Desempenho realista**: Grandes ganhos de peso (700g a 900g/dia), preparando os animais para o abate com carcaça pesada e bem acabada.`
          : "**Fantástico Fator P** - Proteico diferenciado para grandes ganhos na seca.";
        rotaAltaPerformance = "Seu setup já está no nível máximo de eficiência de terminação a pasto seco. Mantenha a consistência no horário de fornecimento e cochos cobertos.";
      } else {
        const rec = PREMIX_PRODUCTS.find(p => p.id === "campo_seca_fatorp") || bestProduct;
        recomendacaoImediata = rec
          ? `**${rec.name}**
- **Justificativa**: Suplemento mineral proteico de consumo moderado com Fator P indicado para recria ou engorda no inverno com pasto seco abundante. Fornece uréia para a digestão da fibra lignificada e o balanço perfeito de energia ruminal e proteína verdadeira para manter o rúmen altamente ativo.
- **Consumo Esperado**: 1g a 2g por kg de peso vivo (aproximadamente 300g a 600g/animal/dia).
- **Desempenho realista**: Médios ganhos de peso (350g a 550g/dia), acelerando a recria de garrotes no período seco.`
          : "**Campo Seca Fator P** - Proteico para recria/engorda na seca.";
        rotaAltaPerformance = "Se quiser migrar para o ganho máximo de terminação (Grandes Ganhos), certifique-se de ter 30cm de cocho linear e adote o **Fantástico Fator P** ou **PRÓ-DDG**.";
      }
    } else {
      // verde_alta with good infra
      if (objetivo === "grandes_ganhos" || atividade === "engorda") {
        const rec = PREMIX_PRODUCTS.find(p => p.id === "campo_aguas_fatorp") || bestProduct;
        recomendacaoImediata = rec
          ? `**${rec.name}**
- **Justificativa**: Suplemento proteico de consumo moderado para a fase de águas. Une proteína de alta digestibilidade com minerais de ponta e o aditivo biológico Fator P para potencializar o ganho médio diário nas pastagens verdes luxuosas.
- **Consumo Esperado**: 1g a 2g por kg de peso vivo (aproximadamente 350g a 700g/animal/dia).
- **Desempenho realista**: Excelentes ganhos de peso (750g a 950g/dia) com excepcional acabamento de gordura na carcaça.`
          : "**Campo Águas Fator P** - Proteico para altas performance nas águas.";
        rotaAltaPerformance = "Para obter o máximo de conversão, certifique-se de que os cochos estejam bem distribuídos no pasto chuvoso de forma que os animais bebam água limpa no bebedouro próximo. Se tiver cocho 30cm, considere proteico-energéticos para terminação.";
      } else {
        const rec = PREMIX_PRODUCTS.find(p => p.id === "campo_aguas_fatorp") || bestProduct;
        recomendacaoImediata = rec
          ? `**${rec.name}** ou **Conversor MC**
- **Justificativa**: Excelente ajuste de proteína para as águas no seu cocho proteinado de 10cm com abastecimento diário.
- **Consumo**: Conforme o produto selecionado (mineral aditivado ou proteinado).
- **Desempenho**: Ganhos médios de peso estáveis de 500g a 700g/dia.`
          : "**Campo Águas Fator P** - Proteico balanceado para as águas.";
        rotaAltaPerformance = "Sua infraestrutura atual está excelente. O lote está muito bem posicionado para a fase de águas.";
      }
    }
  }

  const mockExplanation = `### Diagnóstico Técnico
${diagnostico}

### Recomendação Imediata e Segura
Recomendamos o seguinte posicionamento para o seu lote pecuário:
- **Produto Indicado**: ${recomendacaoImediata}

### Rota de Alta Performance (Plano de Evolução)
${rotaAltaPerformance}

### Mecanismo de Ação do Fator P
O **Fator P** é um aditivo biológico natural exclusivo da PREMIX composto por leveduras vivas (*Saccharomyces cerevisiae*), prebióticos, probióticos e óleos essenciais funcionais. Ele atua diretamente no ambiente ruminal:
1. **Estabilização do pH Ruminal**: Evita quedas bruscas de pH, prevenindo a acidose metabólica subclínica.
2. **Estímulo às Bactérias Celulolíticas**: Aumenta em até 20% a taxa de digestibilidade da fibra do pasto (lignina/celulose), permitindo que o animal extraia mais nutrientes da mesma porção de capim.
3. **Melhoria da Conversão Alimentar**: O animal aproveita melhor a energia, o que resulta em maior GMD (Ganho Médio Diário) e redução comprovada de até 15% na emissão de gás metano por quilo de carne produzida (pecuária verde de baixo carbono).

### Dicas Práticas de Manejo no Campo
- **1. Adaptação Obrigatória de Uréia**: Para qualquer produto que contenha uréia (como as linhas Seca), faça a adaptação de 7 dias: forneça 1/3 do produto misturado com sal mineral comum nos primeiros 3 dias, 1/2 nos dias 4 a 6, e o produto puro a partir do 7º dia. Nunca forneça uréia para animais em jejum, desidratados ou enfraquecidos.
- **2. Leitura Diária de Cocho**: Realize a leitura do cocho sempre no mesmo horário pela manhã. Se houver 'cocho sujo' (sobras empedradas ou molhadas), descarte o material para evitar fungos. Se houver 'cocho limpo liso', aumente o fornecimento em 10% para evitar restrição.
- **3. Monitoramento de Fezes (Score Fecal)**: Na seca, monitore as fezes do lote. Fezes em formato de 'placa dura' (com anéis concêntricos evidentes) indicam capim fibroso com falta de proteína/uréia. Fezes mais pastosas e homogêneas indicam que a suplementação Premix está atuando com sucesso na digestão da fibra.

### Conclusão do Atendimento
A estratégia nutricional proposta foi desenhada especificamente para maximizar o aproveitamento digestivo dos animais dentro da reality operacional atual da fazenda. Ao alinhar a nutrição de alta performance da Premix com as práticas corretas de manejo no campo, garantimos a maximização dos resultados financeiros e o bem-estar zootécnico do rebanho de forma segura e sustentável.

### Mensagem Pronta para Envio (WhatsApp / CRM)
Olá! Elaboramos o diagnóstico nutricional para o seu rebanho e temos a recomendação ideal para o momento. Com base na atividade e estrutura atual de cocho, o produto indicado é o **${bestProduct?.name || "Suplemento Premix indicado"}**. Este produto garantirá o suprimento correto de minerais e uréia para otimizar a digestão ruminal, gerando excelentes ganhos de peso com total segurança alimentar. 

*Frequência indicada:* Abastecimento conforme o manejo recomendado.
*Próximo passo:* Seguir as dicas de adaptação técnica de uréia no campo para garantir o máximo desempenho biológico sem riscos de dominância no lote. Estou à inteira disposição para apoiar você e sua equipe de campo nesta jornada de alta produtividade!`;

  return mockExplanation;
}

// ==========================================
// ADVISOR ENDPOINT
// ==========================================

app.post("/api/advisor/recommend", async (req, res) => {
  try {
    const { atividade, objetivo, pasture, frequency, cochoType, previousYearPerception } = req.body;

    // Validate required fields
    if (!atividade || !objetivo || !pasture || !frequency || !cochoType) {
      res.status(400).json({ error: "Parâmetros incompletos. Por favor, preencha todos os filtros do fluxograma." });
      return;
    }

    const filters: AdvisorFilters = { atividade, objetivo, pasture, frequency, cochoType, previousYearPerception };

    // 1. Apply structured local filter (single source of truth)
    const matchingProducts = filterProductsByFilters(filters);
    
    // 2. Get fallback if too restrictive
    const finalMatchingList = matchingProducts.length > 0 ? matchingProducts : getFallbackProducts(filters);
    
    // 3. Select best product
    const bestProduct = selectBestProduct(finalMatchingList, filters);

    // 4. Try NVIDIA NIM AI
    const apiKey = process.env.NVIDIA_NIM_API_KEY;
    const isMockKey = !apiKey || apiKey === "YOUR_NVIDIA_NIM_API_KEY" || apiKey === "MOCK_KEY" || apiKey.trim() === "";

    let responseText = "";
    let isFallback = false;

    if (!isMockKey) {
      try {
        const client = getNvidiaNimClient();
        const systemPrompt = buildSystemPrompt(filters, finalMatchingList, bestProduct);
        const modelToUse = currentNimConfig?.model || NVIDIA_MODEL;
        
        const completion = await client.chat.completions.create({
          model: modelToUse,
          messages: [{ role: "system", content: systemPrompt }],
          temperature: 0.3,
          max_tokens: 4000,
        });
        
        responseText = completion.choices[0]?.message?.content || "";
        
        if (!responseText) {
          throw new Error("Empty response from NVIDIA NIM");
        }
        
        // VALIDATE: Check for hallucinated products
        const validation = validateAIResponse(responseText);
        if (!validation.valid) {
          console.warn("AI hallucination detected! Invalid products:", validation.invalidProducts);
          console.warn("Falling back to local zootecnic algorithm...");
          isFallback = true;
        }
      } catch (nimError) {
        console.error("NVIDIA NIM API call failed, falling back to local zootecnic logic:", nimError);
        isFallback = true;
      }
    } else {
      isFallback = true;
    }

    if (isFallback || !responseText) {
      responseText = generateFallbackRecommendation(filters, finalMatchingList, bestProduct);
      isFallback = true;
    }

    const modelToUse = currentNimConfig?.model || NVIDIA_MODEL;
    res.json({
      recommendation: responseText,
      matchedProducts: finalMatchingList,
      bestProduct: bestProduct?.id || null,
      isFallback,
      model: isFallback ? "local-zootechnic-algorithm" : modelToUse
    });

  } catch (error) {
    console.error("Erro na rota de recomendação do Advisor:", error);
    res.status(500).json({ error: "Erro interno ao processar a recomendação de nutrição animal." });
  }
});

// ==========================================
// CHAT ENDPOINT
// ==========================================

app.post("/api/advisor/chat", async (req, res) => {
  try {
    const { messages, filters, recommendationContext } = req.body;

    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: "Mensagens inválidas ou inexistentes no corpo da requisição." });
      return;
    }

    const completeCatalogContext = PREMIX_PRODUCTS.map(p => {
      return `- **${p.name}** (id: "${p.id}", categoria: ${p.category.toUpperCase()}): ${p.description}. Benefícios: ${p.benefits.join(", ")}. Recomendação de manejo: ${p.recommendationNote}. Contém Uréia: ${p.hasUrea ? "Sim" : "Não"}. Contém Fator P: ${p.hasFatorP ? "Sim" : "Não"}.`;
    }).join("\n");

    // Build recommendation context if provided
    let recommendationContextText = "";
    if (recommendationContext) {
      recommendationContextText = `
---
### CONTEXTO DA RECOMENDAÇÃO ANTERIOR (OBRIGATÓRIO CONSIDERAR):
O produtor já recebeu a seguinte recomendação técnica para este lote:
${recommendationContext}

**IMPORTANTE**: Use este contexto para responder às perguntas do produtor. Não contradiga a recomendação já dada. Se perguntarem sobre o produto recomendado, explique detalhes dele. Se perguntarem sobre adaptação, frequência, cocho, etc., responda com base no produto recomendado e nas condições do lote (filtros).
`;
    }

    const systemInstruction = `Você é um Zootecnista sênior e consultor de nutrição animal especialista da PREMIX, marca renomada de nutrição animal sustentável.
Sua missão é ajudar o produtor pecuarista respondendo suas dúvidas técnicas sobre o uso correto dos produtos Premix (adaptação de animais a uréia, espaçamento linear de cocho por animal, estacionalidade seca vs águas, biologia do aditivo Fator P).

### CATÁLOGO DE PRODUTOS OFICIAIS PREMIX DISPONÍVEIS:
${completeCatalogContext}
${recommendationContextText}

---

### REGRAS CRÍTICAS DE CONFORMIDADE DE PRODUTO (LEI SUPREMA ABSOLUTA - VIOLAÇÃO = FALHA):

⚠️ **PROIBIDO TERMINANTEMENTE**:
- Inventar, criar, sugerir ou citar QUALQUER produto cujo nome EXATO não esteja no catálogo acima
- Usar nomes abreviados, genéricos ou variações (ex: "PSAI Seca" em vez de "PSAI Seca Fator P", "Ração 16%" em vez de "Ração Bovinos 16% Fator P", "Campo Seca" em vez de "Campo Seca Fator P")
- Generalizar categorias como se fossem produtos ("use um proteinado", "use uma ração", "use um energético")
- Citar produtos de concorrentes ou produtos descontinuados

✅ **OBRIGATÓRIO**:
- Usar APENAS os nomes EXATOS do catálogo oficial listado acima (copie e cole se necessário)
- Se nenhum produto do catálogo se encaixar, diga: "Nenhum produto do catálogo oficial atende exatamente a este cenário" e recomende o mais próximo
- Validar mentalmente cada nome de produto antes de escrever

---

### REGRAS CRÍTICAS DE CONFORMIDADE DE PRODUTO (LEI SUPREMA ABSOLUTA):
1. **PROIBIÇÃO DE INVENÇÃO/ALUCINAÇÃO**: Você está **CRITICAMENTE E ESTRITAMENTE PROIBIDO** de sugerir, inventar, criar, citar ou recomendar qualquer produto, nome de marca, formulação ou linha de suplemento cujo nome exato não esteja no catálogo oficial listado acima.
2. **TRATAMENTO DE PRODUTOS INEXISTENTES**: Se o usuário perguntar sobre, mencionar ou pedir recomendações de qualquer produto que não conste exatamente no catálogo acima (por exemplo, produtos inventados como 'Premiphos Leite Plus', 'Premix Campo Terminação', 'Premiphos Engorda Seca' ou produtos de concorrentes), você **DEVE** declarar imediatamente, de forma educada e clara, que:
"Este produto não faz parte do catálogo oficial de nutrição animal da PREMIX."
Em seguida, direcione o usuário exclusivamente para a alternativa oficial mais adequada listada em nosso catálogo.
3. **FIEL AO CATÁLOGO**: Baseie todas as suas respostas técnicas exclusivamente nas propriedades, dosagens, nomes e benefícios dos produtos que estão declarados no catálogo oficial fornecido. Não faça generalizações que levem à criação de produtos falsos. Use apenas os nomes exatos do catálogo.

---

Caso o usuário pergunte sobre algum produto ou sobre o manejo da fazenda, dê uma resposta extremamente prática, científica, atenciosa e de fácil entendimento rural.
Sempre enfatize as regras de segurança biológica:
- Cochos de 4cm de espaçamento só servem para aditivados/baixo consumo. Proteinados (mínimo 10cm) e Energéticos (mínimo 30cm) causam dominância grave em cochos pequenos.
- Fornecer proteinados com frequência abaixo de diária causa intoxicação de uréia ou acidose ruminal devido ao consumo faminto de uma só vez.
- Produtos com uréia exigem cocho COBERTO para evitar que a água acumule e cause intoxicação por uréia dissolvida (que é fatal).
- O Fator P é um aditivo biológico natural exclusivo que aumenta a digestão da fibra pelo rúmen sem aditivos químicos nocivos.`;

    const apiKey = process.env.NVIDIA_NIM_API_KEY;
    const isMockKey = !apiKey || apiKey === "YOUR_NVIDIA_NIM_API_KEY" || apiKey === "MOCK_KEY" || apiKey.trim() === "";

    let replyText = "";
    let isFallback = false;

    if (!isMockKey) {
      try {
        const client = getNvidiaNimClient();
        const contents: ChatMessageParam[] = messages.map(m => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.content
        }));
        const modelToUse = currentNimConfig?.model || NVIDIA_MODEL;

        const completion = await client.chat.completions.create({
          model: modelToUse,
          messages: [
            { role: "system", content: systemInstruction } as ChatMessageParam,
            ...contents
          ],
          temperature: 0.5,
          max_tokens: 2000,
        });
        
        replyText = completion.choices[0]?.message?.content || "";
        
        if (!replyText) {
          throw new Error("Empty response from NVIDIA NIM");
        }
        
        // VALIDATE: Check for hallucinated products in chat response too
        const validation = validateAIResponse(replyText);
        if (!validation.valid) {
          console.warn("AI hallucination detected in chat! Invalid products:", validation.invalidProducts);
          console.warn("Falling back to local expert chat logic...");
          isFallback = true;
        }
      } catch (nimError) {
        console.error("NVIDIA NIM Chat API call failed, falling back to local expert chat logic:", nimError);
        isFallback = true;
      }
    } else {
      isFallback = true;
    }

    if (isFallback || !replyText) {
      // Intelligent mock responses based on question keywords
      const lastUserMsg = messages[messages.length - 1]?.content?.toLowerCase() || "";
      let reply = "Como especialista da Premix, estou aqui para lhe ajudar a planejar seu manejo zootécnico com total segurança.";

      if (lastUserMsg.includes("adaptação") || lastUserMsg.includes("adaptar")) {
        reply = `**Protocolo Técnico de Adaptação de Uréia (Linha Seca / Proteicos):**\nPara garantir o pleno funcionamento ruminal sem riscos de toxicidade, siga rigorosamente a regra dos 7 dias:\n1. **Dias 1 a 3**: Misture 1 parte do suplemento Premix com 2 partes de sal mineral comum sem uréia.\n2. **Dias 4 a 6**: Misture 1 parte do suplemento com 1 parte de sal mineral comum.\n3. **Dia 7 em diante**: Forneça o produto Premix puro no cocho de forma contínua.\n\n*Atenção: Nunca forneça suplementos com uréia para animais famintos ou em jejum prolongado.*`;
      } else if (lastUserMsg.includes("cocho") || lastUserMsg.includes("espaço") || lastUserMsg.includes("espaçamento")) {
        reply = `**Recomendações Técnicas de Espaçamento de Cocho Linear por Animal:**\nA área linear do cocho é o principal fator regulador de dominância social no lote:\n- **Suplementos Aditivados (baixo consumo, ex: Linha Premiphos Fator P, Conversor MC, Phós 20A)**: 4 cm lineares por animal. Consumo seguro por lamber, sem risco de intoxicação.\n- **Suplementos Ureiados (ex: Ureia 10 20A, Ureia 15/20/27)**: 8 cm lineares por animal. Requer cocho COBERTO.\n- **Suplementos Proteicos/Adensados (médio consumo, ex: Campo 30/50/Seca/Extra, Campo Águas, Fantástico Fator P)**: 10 a 15 cm lineares por animal. Permite que o lote consuma de forma uniforme.\n- **Suplementos Energéticos e Ração (alto consumo, ex: produtos de confinamento)**: 30 a 50 cm lineares por animal. Crucial para que todos os animais tenham acesso simultâneo, evitando acidose nos dominantes e fome nos submetidos.`;
      } else if (lastUserMsg.includes("frequência") || lastUserMsg.includes("salga") || lastUserMsg.includes("dia")) {
        reply = `**Frequência de Salga e Segurança Metabólica:**\n- Produtos proteicos, proteico-energéticos e concentrados de confinamento **exigem abastecimento DIÁRIO**. Fornecê-los de maneira intermitente faz com que o gado consuma com voracidade extrema na reposição, levando a distúrbios graves como acidose lática ou intoxicação fatal por uréia.\n- Para manejos extensivos onde o cocho só é abastecido 2x ou 3x por semana, utilize **APENAS** suplementos aditivados de baixo consumo (como as linhas Premiphos Cria/Recria/Engorda Fator P, Conversor MC, Phós 20A, Araguaia 20A), que possuem auto-limitação de ingestão pelo próprio sal comum.`;
      } else if (lastUserMsg.includes("fator p") || lastUserMsg.includes("fatorp") || lastUserMsg.includes("aditivo")) {
        reply = `**Mecanismo de Ação do Aditivo Biológico Fator P:**\nO Fator P é um complexo simbiótico natural patenteado pela PREMIX que atua diretamente no rúmen do animal:\n1. **Estímulo Microbiano**: Alimenta e multiplica as populações de bactérias celulolíticas (responsáveis por quebrar a fibra rígida do capim).\n2. **Aproveitamento Energético**: O gado extrai de 15% a 20% mais energia do pasto verde ou seco.\n3. **Sustentabilidade**: Reduz em até 15% as emissões de metano entérico, gerando uma carne ecológica com pegada de carbono reduzida e aceleração de ganho de peso sem estimulantes químicos artificiais.`;
      } else if (lastUserMsg.includes("chuva") || lastUserMsg.includes("água") || lastUserMsg.includes("coberto")) {
        reply = `**Chuva e Perigo de Intoxicação no Cocho:**\n- Suplementos que contêm **Uréia** (como as linhas Seca: Ureia 10/15/20/27, Campo 30/50/Seca/Extra, Campo Seca Fator P, Protene 300, Fantástico Fator P, PRÓ-DDG) exigem obrigatoriamente **cochos COBERTOS**.\n- Se a chuva molhar o suplemento, a uréia se dissolve na água acumulada no fundo do cocho. Os animais, atraídos pelo sabor do sal, bebem essa água supersaturada de uréia de uma única vez, causando intoxicação amoniacal aguda fulminante (morte em minutos).\n- Para cochos **descobertos**, utilize apenas suplementos livres de uréia, como: **Conversor MC, Phós 40/60/80 20A, Araguaia 60/80 20A, Premiphos 60/80 20A, Premiphos Monta Fator P, Premiphos Recria Fator P (se não tiver uréia)**.`;
      } else {
        reply = `Olá! Sou o Zootecnista Virtual da Premix. Com base no seu catálogo, estou preparado para tirar todas as suas dúvidas sobre:\n1. **Protocolo de Adaptação** (Como fazer a transição para a uréia de forma segura).\n2. **Dimensionamento de Cochos** (Mínimo de 4cm para aditivados, 8cm para ureia, 10cm para proteinados e 30cm para energéticos).\n3. **Manejo de Chuvas** (Riscos de uréia dissolvida em cochos descobertos).\n4. **Frequência de Salga** (Por que proteinados exigem fornecimento diário).\n5. **Tecnologia Fator P** (Como o aditivo orgânico otimiza a digestão do capim).\n\nQual destas frentes técnicas você gostaria de aprofundar hoje para otimizar sua fazenda?`;
      }

      res.json({ reply });
      return;
    }

    res.json({ reply: replyText });

  } catch (error) {
    console.error("Erro na rota de chat do Advisor:", error);
    res.status(500).json({ error: "Erro interno no chat de assessoria zootécnica." });
  }
});

// Serve static React files and Vite dev server middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev middleware mounted.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Serving production static files from dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
    const activeModel = currentNimConfig?.model || process.env.NVIDIA_NIM_MODEL || NVIDIA_MODEL;
    console.log(`AI Engine: NVIDIA NIM (${activeModel})`);
    if (currentNimConfig) {
      console.log(`  Using admin-configured API key`);
    } else if (process.env.NVIDIA_NIM_API_KEY) {
      console.log(`  Using environment variable API key`);
    } else {
      console.log(`  No API key configured - using fallback algorithm`);
    }
  });
}

startServer();