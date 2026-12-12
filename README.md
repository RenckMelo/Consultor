<div align="center">
  <h1>🐄 PREMIX Agro CRM & Advisor</h1>
  <p><strong>Sistema completo de CRM pecuário + Consultor Zootécnico com IA (NVIDIA NIM)</strong></p>
  <p>Desenvolvido para consultores e representantes da PREMIX Nutrição Animal</p>
</div>

---

## 🚀 Funcionalidades Principais

### 📋 **CRM de Produtores Pecuários**
- Cadastro completo de fazendas/produtores com posicionamento técnico
- Histórico de compras, mensagens trocadas e status de relacionamento
- Filtros avançados (busca, status, representante)
- Export/Import JSON para backup
- Sincronização Firebase Firestore + fallback LocalStorage
- Controle de acesso por usuário (admin vê todos, consultores veem apenas seus clientes)

### 🧠 **Consultor Zootécnico IA (Premix Tech Advisor)**
- **Fluxograma interativo de 5 etapas** para diagnóstico nutricional preciso
- **Motor de IA NVIDIA NIM** (Nemotron 3 Ultra) para pareceres técnicos de nível sênior
- **Algoritmo zootécnico rigoroso** de filtragem de produtos (segurança biológica)
- **Chat técnico especializado** para dúvidas de manejo (adaptação uréia, cochos, Fator P, chuvas)
- **Vinculação direta ao CRM** - salva recomendação na ficha do produtor
- **Mensagem pronta para WhatsApp/CRM** com formatação profissional
- **Contador global de uso da IA** em tempo real (cota diária Gemini Free Tier)

### 🛡️ **Regras de Segurança Nutricional (Hardcoded no Algoritmo)**
| Espaçamento Cocho | Produtos Permitidos | Requisitos |
|-------------------|---------------------|------------|
| **4 cm (Mineral)** | Minerais/Aditivados **SEM uréia** | Cocho descoberto OK, salga intermitente OK |
| **8 cm (Ureiado)** | Minerais/Aditivados **COM uréia** | **Cocho COBERTO obrigatório** |
| **10-15 cm (Proteinado)** | Minerais, Aditivados, Proteinados | Fornecimento **DIÁRIO obrigatório** |
| **30 cm (Proteico-Energético)** | **TODOS** (inclui energéticos, rações, confinamento) | Fornecimento **DIÁRIO obrigatório** |

---

## 🏗️ Arquitetura Técnica

```
┌─────────────────────────────────────────────────────────────┐
│                    PREMIX AGRO CRM & ADVISOR                │
├─────────────────────────────────────────────────────────────┤
│  Frontend (React 19 + TypeScript + Tailwind CSS 4 + Vite 6)│
│  ├── CRM Dashboard                                          │
│  ├── Product Flowchart (Advisor IA)                         │
│  └── Components (Login, Navbar, Chat, Quota Widget)        │
├─────────────────────────────────────────────────────────────┤
│  Backend (Node.js + Express + TypeScript)                   │
│  ├── /api/advisor/recommend  → NVIDIA NIM (Nemotron 3 Ultra)│
│  ├── /api/advisor/chat       → NVIDIA NIM + Contexto RAG   │
│  ├── /api/products           → Catálogo PREMIX (100+ prod) │
│  └── /api/health             → Health check                │
├─────────────────────────────────────────────────────────────┤
│  Database: Firebase Firestore (Clientes, Usuários, Quota IA)│
│  Fallback: LocalStorage (modo offline completo)            │
└─────────────────────────────────────────────────────────────┘
```

---

## 📦 Catálogo de Produtos PREMIX (Base de Conhecimento)

O sistema utiliza **exclusivamente** os produtos oficiais do catálogo PREMIX (~115 produtos):

- **Linha Branca (Minerais/Aditivados)**: Araguaia, Phós, Premiphos, Conversor, Mineral Maior, Nitrogenado, Núcleo Crescimento
- **Linha Campo (Proteinados/Adensados)**: Campo 30/50/Seca/Extra/Águas/Verão/Creep/Pré-Monta (+ variantes Fator P)
- **Proteicos Especiais**: Fantástico Fator P, PRÓ-DDG, Protene 300 Next MC, Concentrados Campo
- **Ureiados**: Ureia 10 20A, Ureia 15/20/27
- **Confinamento/Energeticos**: Para terminação intensiva (cocho 30cm)

**Características mapeadas por produto:**
- Categoria: `mineral` | `aditivado` | `proteico` | `energetico` | `confinamento`
- Objetivo: `cria` | `recria` | `engorda`
- Performance: `mantenca` | `pequenos_ganhos` | `medios_ganhos` | `grandes_ganhos`
- Pasto: `verde_alta` | `seco_alta` | `seco_baixa`
- Cocho: `pequeno` | `grande` | `qualquer`
- Tipo Cocho: `coberto` | `descoberto` | `qualquer`
- Frequência: `diaria` | `baixa` | `qualquer`
- Flags: `hasUrea`, `hasFatorP`

---

## ⚙️ Instalação e Execução

### Pré-requisitos
- **Node.js 20+** 
- **npm 10+**
- Conta **NVIDIA NIM** (para IA) - [build.nvidia.com](https://build.nvidia.com/explore/discover)
- Projeto **Firebase** (para CRM e quota IA)

### 1. Clone e instale dependências
```bash
cd premix-agro-crm-advisor
npm install
```

### 2. Configure variáveis de ambiente
```bash
cp .env.example .env
# Edite .env com suas chaves reais
```

**Variáveis obrigatórias para IA:**
```env
NVIDIA_NIM_API_KEY=sua_chave_nvidia_nim_aqui
NVIDIA_NIM_BASE_URL=https://integrate.api.nvidia.com/v1
NVIDIA_NIM_MODEL=nvidia/nemotron-3-ultra
```

**Variáveis obrigatórias para Firebase:**
```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
# ... demais chaves do Firebase
```

### 3. Execute em desenvolvimento
```bash
npm run dev
# Servidor: http://localhost:3000
```

### 4. Build para produção
```bash
npm run build
npm start
```

---

## 🔑 Como obter chave NVIDIA NIM

1. Acesse: **https://build.nvidia.com/explore/discover**
2. Faça login/crie conta NVIDIA
3. Procure por **"Nemotron 3 Ultra"** ou **"Llama 3.1 405B"**
4. Clique em **"Get API Key"**
5. Copie a chave para `NVIDIA_NIM_API_KEY` no `.env`

**Modelos recomendados para raciocínio técnico zootécnico:**
| Modelo | ID | Melhor para |
|--------|-----|-------------|
| **Nemotron 3 Ultra** | `nvidia/nemotron-3-ultra` | ⭐ **RECOMENDADO** - Raciocínio complexo, instruções técnicas |
| Llama 3.1 405B | `meta/llama-3.1-405b-instruct` | Alternativa open-source de alta qualidade |
| Nemotron 4 340B | `nvidia/nemotron-4-340b-instruct` | Nova geração, excelente em português |

---

## 🧪 Testando o Sistema

### Credenciais padrão (modo offline/Firebase):
| Usuário | Senha | Perfil |
|---------|-------|--------|
| `randal` | `Randal` | Administrador (vê todos clientes) |
| `mariana` | `mariana` | Consultor de Campo |
| `carlos` | `carlos` | Consultor de Campo |

### Fluxo de teste do Advisor:
1. Acesse aba **"Consultor IA"**
2. Complete as 5 etapas do fluxograma:
   - Atividade: Cria/Recria/Engorda
   - Objetivo: Mantença → Grandes Ganhos
   - Pasto: Verde/Seco Muita Bucha/Seco Pouca Bucha
   - Frequência: Diariamente / 2x / 3x semana
   - Cocho: 4cm / 8cm / 10-15cm / 30cm
3. Clique **"Gerar Parecer de IA"**
4. Veja recomendação técnica completa + mensagem WhatsApp
5. Opcional: Vincule ao CRM selecionando um produtor

---

## 📁 Estrutura do Projeto

```
premix-agro-crm-advisor/
├── .env                      # Variáveis de ambiente (não versionar)
├── .env.example             # Template de configuração
├── package.json
├── tsconfig.json
├── vite.config.ts
├── server.ts                # Backend Express + NVIDIA NIM
├── netlify.toml             # Deploy Netlify
├── firestore.rules          # Regras de segurança Firestore
├── firebase-applet-config.json
├── src/
│   ├── main.tsx             # Entry point React
│   ├── App.tsx              # App principal (tabs CRM/Advisor)
│   ├── types.ts             # Tipos TypeScript compartilhados
│   ├── premixProducts.ts    # 🎯 CATÁLOGO OFICIAL PREMIX (115+ produtos)
│   ├── firebase.ts          # Config Firebase + Quota IA global
│   ├── index.css            # Tailwind CSS 4 + estilos globais
│   └── components/
│       ├── Navbar.tsx       # Navegação + Quota IA compacta
│       ├── Login.tsx        # Autenticação Firebase + Offline
│       ├── CrmDashboard.tsx # CRM completo produtores
│       ├── ProductFlowchart.tsx # Advisor IA + Fluxograma + Chat
│       └── GlobalAiQuotaWidget.tsx # Widget cota IA tempo real
├── public/
│   ├── favicon.svg
│   └── _redirects           # SPA routing Netlify
└── dist/                    # Build de produção (gitignored)
```

---

## 🔒 Segurança e Boas Práticas

### Regras de Firestore (`firestore.rules`)
- Usuários só veem/editam seus próprios clientes
- Admin (`randal`) tem acesso total
- Contador global de quota IA: leitura pública, escrita apenas via server

### Algoritmo de Filtragem (Single Source of Truth)
- **Cliente e Servidor usam a MESMA lógica** (`filterProductsByFilters`)
- Garante que produtos exibidos em tempo real = produtos recomendados pela IA
- Fallback progressivo: Atividade+Pasto → Atividade → Todos

### Validação de Produtos (Anti-Alucinação)
- IA **PROIBIDA** de inventar produtos não existentes no catálogo
- Sistema instrui IA a responder: *"Este produto não faz parte do catálogo oficial da PREMIX"*
- Fallback local usa **apenas** produtos reais do `PREMIX_PRODUCTS`

---

## 🌐 Deploy

### Netlify (Recomendado)
```bash
# Conecte repo no Netlify
# Build command: npm run build
# Output: dist
# Functions: netlify/functions (se usar serverless)
```
Arquivo `netlify.toml` já configurado para SPA + redirects.

### Docker
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 📝 Changelog v2.5.0 (Atual)

### 🎯 **IA Engine: NVIDIA NIM (Nemotron 3 Ultra)**
- ✅ Migração completa de Google Gemini → NVIDIA NIM
- ✅ Modelo `nvidia/nemotron-3-ultra` para raciocínio técnico superior
- ✅ Cliente OpenAI-compatível (`openai` package)
- ✅ Fallback robusto para algoritmo local zootécnico

### 🔧 **Algoritmo Zootécnico Corrigido e Unificado**
- ✅ **Single Source of Truth**: Cliente e Servidor usam mesma função `filterProductsByFilters`
- ✅ **Cocho "ureiado" (8cm)**: Agora permite produtos COM uréia (correção crítica)
- ✅ **Cocho "mineral" (4cm)**: Bloqueia produtos COM uréia (segurança)
- ✅ **Cocho "proteico_energetico" (30cm)**: Suporte completo implementado
- ✅ **Frequência intermitente**: Bloqueia proteinados/energéticos corretamente
- ✅ **Fallback inteligente**: Relaxa filtros progressivamente (Atividade+Pasto → Atividade → Todos)

### 🛡️ **Eliminação de Alucinações de Produtos**
- ✅ Removidas referências a produtos inexistentes: `PSAI`, `Ração 16%`, `Ração 18%`, `Premiphos Recria/Engorda Águas Fator P`, `Premiproteico`
- ✅ Fallback local usa **EXCLUSIVAMENTE** produtos do catálogo `PREMIX_PRODUCTS` real
- ✅ Seleção de melhor produto baseada em scoring zootécnico (Fator P, categoria, cocho, pasto)

### 📦 **Catálogo PREMIX como Base Única**
- ✅ 115+ produtos oficiais mapeados com metadados completos
- ✅ Todas as recomendações (IA + Fallback) usam apenas nomes exatos do catálogo
- ✅ Chat técnico validado contra catálogo real

### 🎨 **UX/UI Melhorias**
- ✅ Filtragem em tempo real sincronizada com backend
- ✅ Indicadores visuais de uréia/Fator P nos cards de produto
- ✅ Widget de quota IA global em tempo real (Firestore listener)
- ✅ Mensagem WhatsApp extraída automaticamente do parecer

---

## 🤝 Contribuição

1. Fork o projeto
2. Crie branch: `git checkout -b feature/nova-funcionalidade`
3. Commit: `git commit -m 'feat: descrição da feature'`
4. Push: `git push origin feature/nova-funcionalidade`
5. Abra Pull Request

---

## 📄 Licença

Proprietário - PREMIX Nutrição Animal S.A.  
Uso restrito a consultores, representantes e parceiros autorizados.

---

## 📞 Suporte

- **Técnico**: Abra issue no repositório
- **Comercial PREMIX**: https://premix.com.br/contato/
- **Documentação NVIDIA NIM**: https://docs.nvidia.com/nim/

---

<div align="center">
  <p><strong>PREMIX</strong> - Nutrição Animal Valorizando a Terra 🌱</p>
  <p>© 2026 - Todos os direitos reservados</p>
</div>