export interface PremixProduct {
  id: string;
  name: string;
  category: "mineral" | "proteico" | "energetico" | "confinamento" | "aditivado";
  objective: ("cria" | "recria" | "engorda")[];
  performanceObjective: ("mantenca" | "pequenos_ganhos" | "medios_ganhos" | "grandes_ganhos")[];
  pasture: ("verde_alta" | "seco_alta" | "seco_baixa")[];
  cochoSize: "pequeno" | "grande" | "qualquer";
  cochoType: "coberto" | "descoberto" | "qualquer";
  frequency: "diaria" | "baixa" | "qualquer";
  description: string;
  benefits: string[];
  recommendationNote: string;
  hasUrea: boolean;
  hasFatorP: boolean;
}

export const PREMIX_PRODUCTS: PremixProduct[] = [
  // --- LINHA BRANCA ---
  {
    id: "araguaia_40",
    name: "Araguaia 40",
    category: "mineral",
    objective: ["recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta", "seco_baixa"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral balanceado pronto para uso, indicado para animais a pasto na região norte do país. Focado em atender as exigências nutricionais das fases de recria e terminação.",
    benefits: [
      "Suplementação mineral equilibrada e de pronto uso",
      "Ótimo custo-benefício para rebanhos comerciais",
      "Formulação ideal para as pastagens da região norte"
    ],
    recommendationNote: "Consumo recomendado de 40 a 70 g/animal/dia. Fornecer à vontade em cochos, de preferência cobertos, com espaçamento de 5 a 8 cm lineares por animal.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "araguaia_60",
    name: "Araguaia 60",
    category: "mineral",
    objective: ["recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta", "seco_baixa"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral pronto para uso com maior teor de fósforo biodisponível (60g/kg), desenvolvido para a recria e engorda a pasto na região norte.",
    benefits: [
      "Fósforo de excelente solubilidade e aproveitamento",
      "Corrige desequilíbrios nutricionais típicos de solos de média fertilidade",
      "Promove o desenvolvimento muscular e ósseo saudável"
    ],
    recommendationNote: "Consumo estimado de 50 a 90 g/animal/dia. Fornecer à vontade aos animais em cochos saleiros (5 a 8 cm lineares/animal), de preferência cobertos.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "araguaia_60_20a",
    name: "Araguaia 60 20A",
    category: "aditivado",
    objective: ["recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta", "seco_baixa"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral balanceado para a região norte com aditivo (20A), probióticos, vitaminas e leveduras que auxiliam na integridade ruminal e no ganho de peso.",
    benefits: [
      "Enriquecido com cromo e zinco orgânicos",
      "Contém probióticos ativos (Bacillus subtilis, Lactobacillus, etc.)",
      "Melhora a integridade do trato digestivo e a conversão do capim"
    ],
    recommendationNote: "Consumo estimado de 50 a 90 g/animal/dia. Fornecer à vontade em cocho saleiro com metragem de 5 a 8 cm lineares por animal.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "araguaia_80",
    name: "Araguaia 80",
    category: "mineral",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta", "seco_baixa"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral de alta concentração de fósforo (80g/kg), completo para todas as fases de criação de bovinos de corte a pasto na região norte.",
    benefits: [
      "Alto teor de fósforo para pastagens de baixa fertilidade",
      "Excelente suporte reprodutivo para fêmeas em cria",
      "Aporte completo de microminerais para excelente escore corporal"
    ],
    recommendationNote: "Consumo recomendado de 60 a 100 g/animal/dia. Fornecer em cocho saleiro, preferencialmente coberto, com metragem de 5 a 8 cm lineares/animal.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "araguaia_80_20a",
    name: "Araguaia 80 20A",
    category: "aditivado",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta", "seco_baixa"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral aditivado (20A) de fósforo elevado para cria, recria e terminação na região norte. Contém leveduras e microrganismos vivos benéficos.",
    benefits: [
      "Combinação de alta mineralização com complexo de aditivos ruminais",
      "Estimula a imunidade e o desenvolvimento ruminal saudável",
      "Melhor digestão da fibra das pastagens"
    ],
    recommendationNote: "Consumo estimado de 60 a 100 g/animal/dia. Fornecer de forma constante em cochos (preferencialmente cobertos) mantendo de 5 a 8 cm lineares por cabeça.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "araguaia_90",
    name: "Araguaia 90",
    category: "mineral",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta", "seco_baixa"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral extra-rico em fósforo (90g/kg) e micronutrientes para solos de baixíssima fertilidade. Perfeito para manter a saúde de rebanhos de cria exigentes.",
    benefits: [
      "Altíssima concentração mineral",
      "Prevenção eficaz de carências minerais graves",
      "Apoio crucial ao escore reprodutivo das matrizes"
    ],
    recommendationNote: "Consumo recomendado de 60 a 100 g/animal/dia. Fornecer em cocho saleiro à vontade com metragem de 5 a 8 cm lineares por animal.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "araguaia_cromo_aguas_vaca",
    name: "Araguaia Cromo Águas Vaca",
    category: "proteico",
    objective: ["cria"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico específico para bovinos em reprodução durante o período das águas. Enriquecido com cromo orgânico e aditivado com salinomicina.",
    benefits: [
      "Aumenta a eficiência reprodutiva das fêmeas no período chuvoso",
      "Otimiza o uso de nitrogênio das pastagens abundantes e verdes",
      "Contém ureia e ureia de liberação lenta para estabilidade ruminal"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo médio de 150 a 200 g/animal/dia. Fornecer puro em cochos cobertos (metragem de 10 a 15 cm por animal). Não fornecer para equídeos.",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "conversor_mc",
    name: "Conversor MC",
    category: "aditivado",
    objective: ["recria", "engorda"],
    performanceObjective: ["medios_ganhos", "grandes_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral aditivado (2A) desenvolvido para recria e terminação. Formulado para maximizar o ganho de peso a pasto por meio de aditivos biológicos de ponta.",
    benefits: [
      "Altíssimo teor de promotores e minerais orgânicos",
      "Contém adsorvente de micotoxinas e leveduras ativas",
      "Excelente incremento de ganho de peso em capim de média a boa qualidade"
    ],
    recommendationNote: "Fornecimento à vontade no cocho. Consumo recomendado de 40 a 50 g para cada 100 kg de peso corporal ao dia.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "conversor_next_mc",
    name: "Conversor Next MC",
    category: "aditivado",
    objective: ["recria", "engorda"],
    performanceObjective: ["medios_ganhos", "grandes_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "coberto",
    frequency: "qualquer",
    description: "Mineral pronto para uso enriquecido com aditivos, leveduras e ureia. Indicado para acelerar o desenvolvimento de animais em recria e engorda.",
    benefits: [
      "Contém ureia protegida de liberação controlada",
      "Contém complexo probiótico avançado e microrganismos vivos",
      "Acelera o rendimento da carcaça e a terminação de bois a pasto"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo recomendado de 40 a 50 g por 100 kg de peso corporal ao dia. Fornecer em cochos cobertos para evitar acúmulo de água. Não fornecer para equídeos.",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "conversor_reproducao_next_mc",
    name: "Conversor Reprodução Next MC",
    category: "aditivado",
    objective: ["cria"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta"],
    cochoSize: "qualquer",
    cochoType: "coberto",
    frequency: "qualquer",
    description: "Mineral completo indicado para bovinos de corte na fase de cria (especialmente matrizes e reprodutores). Desenvolvido para o período de chuvas e excelente qualidade de pastagem.",
    benefits: [
      "Melhora os índices reprodutivos e o escore de condição corporal",
      "Contém ureia protegida, minerais orgânicos e probióticos",
      "Estimula a imunidade do rebanho e a fertilidade em monta"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo de 40 a 50 g por 100 kg de peso corporal ao dia. Fornecer em cochos cobertos que evitem acúmulo de água.",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "fos_premium",
    name: "Fós Premium",
    category: "aditivado",
    objective: ["cria"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral premium aditivado com aminoácidos e o exclusivo Fator P. Projetado para otimizar os parâmetros de reprodução de doadoras, receptoras e rebanhos em período de monta.",
    benefits: [
      "Altíssima concentração de fósforo e macrominerais",
      "Melhora expressiva nas taxas de concepção e fertilidade",
      "Fator P estimula a resposta imunológica e digestiva",
      "Contém ômegas 3, 6 e 9 e Saccharomyces cerevisiae vivos"
    ],
    recommendationNote: "Consumo recomendado de 80 a 130 g/animal/dia. Colocar à vontade no cocho saleiro com metragem linear de 5 a 8 cm por animal.",
    hasUrea: false,
    hasFatorP: true
  },
  {
    id: "mineral_maior_next_mc",
    name: "Mineral Maior Next MC",
    category: "mineral",
    objective: ["recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta"],
    cochoSize: "qualquer",
    cochoType: "coberto",
    frequency: "qualquer",
    description: "Suplemento mineral pronto para uso com ureia e flavomicina, específico para bovinos de corte nas fases de recria e engorda durante o período das águas.",
    benefits: [
      "Flavomicina melhora a digestibilidade da pastagem",
      "Ureia atua como fonte segura de NNP durante o período chuvoso",
      "Promove o ganho constante de carcaça e estrutura corporal"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo estimado de 20 a 25 g por 100 kg de peso corporal ao dia. Fornecer sempre em cochos cobertos.",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "mineral_maior_up",
    name: "Mineral Maior Up",
    category: "mineral",
    objective: ["recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta"],
    cochoSize: "qualquer",
    cochoType: "coberto",
    frequency: "qualquer",
    description: "Suplemento mineral com uréia e flavomicina, formulado para acelerar o crescimento (recria) e engorda de bovinos a pasto nas águas.",
    benefits: [
      "Estabilidade ruminal garantida pelos aditivos integrados",
      "Uréia segura de consumo controlado e eficiente",
      "Aproveita ao máximo o crescimento vegetativo do capim das chuvas"
    ],
    recommendationNote: "Consumo médio de 20 a 25 g por 100 kg de peso corporal ao dia. Fornecer em cochos cobertos que evitem o acúmulo de água das chuvas.",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "nitrogenado_40_flex_la",
    name: "Nitrogenado 40 Flex L.A",
    category: "mineral",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "coberto",
    frequency: "qualquer",
    description: "Suplemento mineral nitrogenado com alto teor proteico de liberação auto-limitada, ideal para manter o rúmen ativo e estável.",
    benefits: [
      "Uréia autolimitada que reduz o risco de intoxicação",
      "Garante aporte nitrogenado seguro e contínuo para a flora ruminal",
      "Mantém ou melhora o escore corporal no pasto seco ou transição"
    ],
    recommendationNote: "Consumo recomendado de 20 a 40 g/100 kg PC ao dia. Deve ser fornecido em cochos protegidos da chuva (cobertos).",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "nucleo_crescimento_next_mc",
    name: "Núcleo Crescimento Next MC",
    category: "mineral",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Núcleo mineral concentrado aditivado com flavomicina, indicado para formulação de suplementos minerais personalizados na fazenda.",
    benefits: [
      "Permite flexibilidade na formulação ao misturar com sal comum",
      "Melhorador de desempenho (flavomicina) aumenta ganho de peso médio",
      "Corrige desvios de minerais de forma prática e econômica"
    ],
    recommendationNote: "Consumo de 20 a 25 g/100 kg PC ao dia (após a mistura recomendada: misturar 2 sacas de núcleo com 1 saca de sal branco comum).",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "phos_40",
    name: "Phós 40",
    category: "mineral",
    objective: ["engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral balanceado indicado para a fase de terminação a pasto em solos ou pastagens de alta fertilidade.",
    benefits: [
      "Atende plenamente as necessidades de terminação",
      "Equilíbrio mineral ideal com fósforo na medida certa",
      "Fácil aceitação e consumo estável"
    ],
    recommendationNote: "Consumo estimado de 40 a 60 g/animal/dia. Disponibilizar em cocho saleiro (5 a 8 cm lineares/animal), idealmente coberto.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "phos_40_20a",
    name: "Phós 40 20A",
    category: "aditivado",
    objective: ["engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral balanceado para terminação, aditivado com probióticos, leveduras e minerais orgânicos que melhoram a conversão do capim.",
    benefits: [
      "Aporte de bactérias ruminais e cromo/zinco orgânicos",
      "Maximiza o rendimento de carcaça na engorda a pasto",
      "Combate estresses e melhora o sistema imune"
    ],
    recommendationNote: "Consumo de 40 a 60 g/animal/dia. Fornecer em cochos cobertos ou protegidos com área linear de 5 a 8 cm por cabeça.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "phos_60",
    name: "Phós 60",
    category: "mineral",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral padrão clássico com fósforo equilibrado para todas as fases em pastos de média fertilidade. Evita desvios nutricionais.",
    benefits: [
      "Mineralização clássica e robusta de alta aceitação",
      "Adequado para cria, recria e terminação de bois a pasto",
      "Corrige deficiências de forma linear durante o ano todo"
    ],
    recommendationNote: "Consumo de 50 a 70 g/animal/dia. Fornecer à vontade em cochos com espaçamento linear de 5 a 8 cm por animal.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "phos_60_20a",
    name: "Phós 60 20A",
    category: "aditivado",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral completo aditivado com leveduras, probióticos ativos, zinco e cromo orgânicos para cria, recria e engorda.",
    benefits: [
      "Favorece a microbiota ruminal e melhora o ganho médio diário",
      "Diminui os impactos negativos de estresse hídrico e alimentar",
      "Auxilia na integridade do rúmen nas fases de crescimento"
    ],
    recommendationNote: "Consumo de 50 a 70 g/animal/dia. Disponibilizar em cocho de 5 a 8 cm lineares por animal, preferencialmente coberto.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "phos_80",
    name: "Phós 80",
    category: "mineral",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral com alta dose de fósforo (80g/kg), altamente solúvel, indispensável para cria, recria e terminação a pasto.",
    benefits: [
      "Suporte absoluto para o índice reprodutivo e natalidade das vacas",
      "Corrige solos e capins deficientes em minerais",
      "Formulação com matérias-primas nobres de alta biodisponibilidade"
    ],
    recommendationNote: "Consumo de 70 a 90 g/animal/dia. Fornecer à vontade aos animais em cochos saleiros, de preferência cobertos.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "phos_80_20a",
    name: "Phós 80 20A",
    category: "aditivado",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Mineral aditivado (20A) de fósforo alto para rebanhos exigentes. Une suporte mineral de cria a um amplo complexo probiótico.",
    benefits: [
      "Potencializa a fertilidade das fêmeas na estação de monta",
      "Probióticos evitam diarreias metabólicas e melhoram a imunidade",
      "Excelente desenvolvimento das crias e bezerros mamando"
    ],
    recommendationNote: "Consumo médio de 70 a 90 g por cabeça ao dia. Disponibilizar em cochos saleiros com metragem de 5 a 8 cm lineares por cabeça.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "phos_90",
    name: "Phós 90",
    category: "mineral",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral ultra-concentrado em fósforo (90g/kg) indicado para solos muito pobres e fazendas focadas em cria intensiva.",
    benefits: [
      "Prevenção robusta do bócio (papeira) e de carências nutricionais graves",
      "Melhora as taxas de emprenhamento no rebanho de cria",
      "Desenvolvimento de bezerros saudáveis e fortes"
    ],
    recommendationNote: "Consumo de 70 a 200 g/animal/dia. Fornecer à vontade em cochos limpos e com drenagem apropriada.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "premiphos_130",
    name: "Premiphos 130",
    category: "mineral",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Mistura mineral de alta tecnologia com alta concentração de fósforo solúvel (130g/kg), desenvolvida para ser misturada com sal comum na fazenda.",
    benefits: [
      "Flexibilidade e economia no preparo de suplementos minerais",
      "Garante uniformidade e diluição estável",
      "Indicado para solos muito deficientes"
    ],
    recommendationNote: "Consumo variável conforme diluição. Sugestão: misturar 75 kg de produto com 50 kg de sal comum no período seco, ou 50 kg com 50 kg no período das águas.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "premiphos_160",
    name: "Premiphos 160",
    category: "mineral",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral com altíssimo teor de fósforo (160g/kg), ideal para elaboração de misturas personalizadas de sal mineralizado na fazenda.",
    benefits: [
      "Economia logística com frete de fósforo concentrado",
      "Excelente suporte para rebanhos de cria de alta genética",
      "Excelente solubilidade e aproveitamento fisiológico"
    ],
    recommendationNote: "Consumo variável de acordo com a diluição recomendada pelo nutricionista. Exemplo: 50 kg com 50 kg de sal comum em capins de médio valor nutricional.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "premiphos_60",
    name: "Premiphos 60",
    category: "mineral",
    objective: ["cria", "recria"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral completo clássico para gado de corte, ideal para prevenir carências minerais na cria e recria em solos médios.",
    benefits: [
      "Completo em minerais essenciais",
      "Excelente suporte contra distúrbios de crescimento",
      "Fornece os macros e micronutrientes na dose exata"
    ],
    recommendationNote: "Consumo médio de 50 a 80 g/animal/dia. Fornecer em cochos cobertos ou protegidos com área de 5 a 8 cm lineares por cabeça.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "premiphos_60_20a",
    name: "Premiphos 60 20A",
    category: "aditivado",
    objective: ["cria", "recria"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral completo para cria e recria enriquecido com aditivos funcionais 20A, prebióticos e bactérias benéficas para o rúmen.",
    benefits: [
      "Contém probióticos ativos para melhor integridade gastrointestinal",
      "Aumenta a absorção e aproveitamento do capim",
      "Fortalece o ganho de estrutura e massa corporal de garrotes"
    ],
    recommendationNote: "Consumo de 50 a 80 g/animal/dia. Disponibilizar em cocho de preferência coberto para evitar perdas.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "premiphos_80",
    name: "Premiphos 80",
    category: "mineral",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral clássico completo com fósforo elevado (80g/kg), desenvolvido para corrigir as carências do capim ao longo de todo o ano.",
    benefits: [
      "Corrige com máxima eficiência desequilíbrios nutricionais a pasto",
      "Garante estabilidade fisiológica e escore produtivo",
      "Macros e microminerais equilibrados para fêmeas leiteiras ou matrizes Nelore"
    ],
    recommendationNote: "Consumo recomendado de 60 a 100 g/animal/dia. Fornecer em cocho saleiro à vontade aos animais.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "premiphos_80_20a",
    name: "Premiphos 80 20A",
    category: "aditivado",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral aditivado (20A) completo, combinando alta concentração mineral (80g/kg fósforo) com complexo de probióticos e leveduras vivas.",
    benefits: [
      "Melhora a eficiência digestiva no pasto fibroso",
      "Reduz estresses e potencializa a fertilidade das vacas",
      "Zinco e cromo orgânicos que fortalecem a imunidade celular"
    ],
    recommendationNote: "Consumo de 60 a 100 g/animal/dia. Fornecer à vontade em cochos com metragem disponível de 5 a 8 cm por cabeça.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "premiphos_ilp",
    name: "Premiphos ILP",
    category: "aditivado",
    objective: ["recria", "engorda"],
    performanceObjective: ["medios_ganhos", "grandes_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "coberto",
    frequency: "qualquer",
    description: "Suplemento mineral completo aditivado com Fator P, específico para bovinos em sistemas de Integração Lavoura-Pecuária (ILP).",
    benefits: [
      "Projetado para pastagens temporárias e consórcios",
      "Contém leveduras, probióticos, prebióticos e minerais orgânicos",
      "Aporte moderado de ureia protegida de alta segurança"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo recomendado de 70 a 170 g/animal/dia. Disponibilizar em cocho de preferência coberto.",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "premiphos_monta",
    name: "Premiphos Monta",
    category: "mineral",
    objective: ["cria"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral com aminoácidos, completo e formulado para fêmeas em reprodução durante a estação de monta.",
    benefits: [
      "Aporte equilibrado de fósforo de alta solubilidade e microelementos",
      "Melhor resposta ovariana e taxa de ovulação",
      "Rápido restabelecimento pós-parto"
    ],
    recommendationNote: "Consumo de 80 a 130 g/animal/dia. Fornecer à vontade em cochos com 5 a 8 cm lineares por cabeça.",
    hasUrea: false,
    hasFatorP: false
  },
  {
    id: "premiphos_monta_fatorp",
    name: "Premiphos Monta Fator P",
    category: "aditivado",
    objective: ["cria"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "qualquer",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Suplemento mineral premium com aminoácidos enriquecido com Fator P, específico para fêmeas em reprodução.",
    benefits: [
      "Fator P estimula e otimiza a conversão de nutrientes a pasto",
      "Melhora as taxas de inseminação e fixação embrionária",
      "Aumenta a resistência e saúde geral das matrizes"
    ],
    recommendationNote: "Consumo médio de 80 a 130 g por cabeça ao dia. Colocar no cocho limpo, respeitando de 5 a 8 cm por animal.",
    hasUrea: false,
    hasFatorP: true
  },
  {
    id: "ureia_10_20a",
    name: "Ureia 10 20A",
    category: "aditivado",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["seco_alta"],
    cochoSize: "qualquer",
    cochoType: "coberto",
    frequency: "qualquer",
    description: "Suplemento mineral com uréia e aditivos funcionais 20A. Ideal para o período seco, estimulando a degradação de fibras secas a pasto.",
    benefits: [
      "Fornece nitrogênio não proteico (uréia) para a microbiota ruminal",
      "Aditivo 20A com probióticos estimula o rúmen e previne perdas de peso",
      "Seguro para adaptação inicial de lotes ao inverno"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo médio de 100 a 250 g/animal/dia. Fornecer sempre em cochos cobertos para evitar acúmulo de água.",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "ureia_15",
    name: "Ureia 15",
    category: "mineral",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["seco_alta"],
    cochoSize: "qualquer",
    cochoType: "coberto",
    frequency: "qualquer",
    description: "Suplemento mineral com uréia clássico, desenvolvido para corrigir desequilíbrios proteicos graves durante a seca.",
    benefits: [
      "Nitrogênio de rápida assimilação para o rúmen pecuário",
      "Evita a perda de peso dos animais na estiagem",
      "Suplementação de baixo custo operacional por cabeça"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo de 100 a 250 g/animal/dia. Requer cocho coberto e adaptação prévia por uma semana.",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "ureia_20",
    name: "Ureia 20",
    category: "mineral",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["seco_alta"],
    cochoSize: "qualquer",
    cochoType: "coberto",
    frequency: "qualquer",
    description: "Suplemento mineral com teor elevado de uréia (20%) indicado para o período seco do ano, fornecendo nitrogênio ideal para manter as bactérias do rúmen.",
    benefits: [
      "Garante a digestão do capim fibroso e seco",
      "Uréia equilibrada com minerais nobres",
      "Elevada economia por lote no período de inverno"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo esperado de 100 a 250 g/animal/dia. Fornecer em cocho saleiro protegido de chuvas.",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "ureia_27",
    name: "Ureia 27",
    category: "mineral",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["seco_alta"],
    cochoSize: "qualquer",
    cochoType: "coberto",
    frequency: "qualquer",
    description: "Suplemento mineral com altíssima concentração de nitrogênio não proteico (NNP - Uréia 27%), específico para seca extrema.",
    benefits: [
      "Máximo aproveitamento proteico ruminal no inverno",
      "Mantém os animais ativos consumindo forragens grossas",
      "Minimiza a perda de peso corporal no pico da seca"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo de 100 a 250 g/animal/dia. Essencial cocho coberto e adaptação rigorosa.",
    hasUrea: true,
    hasFatorP: false
  },

  // --- LINHA CAMPO ---
  {
    id: "campo_30",
    name: "Campo 30",
    category: "proteico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["seco_alta", "seco_baixa"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico indicado para bovinos de corte. Corrige desequilíbrios nutricionais no período de seca e transição.",
    benefits: [
      "Estimula a digestão e o consumo de capim seco",
      "Evita a perda de peso e apoia ganhos modestos na seca",
      "Combina proteína verdadeira com nitrogênio não proteico (ureia)"
    ],
    recommendationNote: "Consumo de 150 a 400 g/animal/dia. Fornecer em cochos cobertos (metragem de 10 a 15 cm lineares por animal). Não fornecer para equídeos.",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "campo_30_fatorp",
    name: "Campo 30 Fator P",
    category: "proteico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos", "medios_ganhos"],
    pasture: ["seco_alta", "seco_baixa"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico para bovinos, enriquecido com o exclusivo aditivo biológico Fator P. Perfeito para manter a produtividade na transição ou seca.",
    benefits: [
      "Fator P estimula e multiplica as bactérias celulolíticas ruminais",
      "Favorece ganho de peso corporal mesmo em pasto de inverno",
      "Excelente equilíbrio proteico e mineral"
    ],
    recommendationNote: "Consumo recomendado de 150 a 400 g/animal/dia. Fornecer em cocho coberto com espaçamento linear de 10 a 15 cm por cabeça.",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "campo_50",
    name: "Campo 50",
    category: "proteico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos", "medios_ganhos"],
    pasture: ["seco_alta", "seco_baixa"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico concentrado com alto teor de proteína (500 g/kg), indicado para animais de cria, recria e engorda na seca.",
    benefits: [
      "Rápido restabelecimento proteico do rúmen no inverno",
      "Evita o efeito sanfona (perda de peso no inverno)",
      "Melhora as taxas de crescimento e desenvolvimento"
    ],
    recommendationNote: "Consumo recomendado de 180 a 450 g/animal/dia. Disponibilizar em cocho protegido da chuva com espaçamento de 10 a 15 cm lineares por animal.",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "campo_50_fatorp",
    name: "Campo 50 Fator P",
    category: "proteico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos", "medios_ganhos"],
    pasture: ["seco_alta", "seco_baixa"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico com Fator P e probióticos, unindo alta proteína (50%) a aditivos promotores de degradação fibrosa na seca.",
    benefits: [
      "Fator P otimiza o ganho de peso e o aproveitamento do capim",
      "Previne a perda de escore das matrizes na gestação",
      "Nutrição de precisão para recria intensiva de inverno"
    ],
    recommendationNote: "Consumo de 180 a 450 g/animal/dia. Fornecer puro em cochos cobertos (10 a 15 cm por animal).",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "campo_aguas",
    name: "Campo Águas",
    category: "proteico",
    objective: ["recria", "engorda"],
    performanceObjective: ["pequenos_ganhos", "medios_ganhos"],
    pasture: ["verde_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico específico para animais em recria e engorda no período das chuvas, otimizando o teor de proteína do capim verde.",
    benefits: [
      "Potencializa o ganho médio diário nas águas",
      "Complementa aminoácidos específicos essenciais",
      "Garante aporte nitrogenado seguro"
    ],
    recommendationNote: "Consumo de 100 a 300 g/animal/dia. Fornecer em cocho coberto (metragem de 10 a 15 cm por cabeça).",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "campo_aguas_20a",
    name: "Campo Águas 20 A",
    category: "proteico",
    objective: ["recria", "engorda"],
    performanceObjective: ["pequenos_ganhos", "medios_ganhos"],
    pasture: ["verde_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Mineral proteico de águas com aditivo 20A, prebióticos e microrganismos vivos, ideal para acelerar o crescimento do gado de recria.",
    benefits: [
      "Aditivo biológico melhora a fermentação ruminal",
      "Melhor conversão do capim abundante em carne",
      "Aporte completo de oligoelementos"
    ],
    recommendationNote: "Consumo estimado de 100 a 300 g/animal/dia. Fornecer em cocho coberto com espaçamento linear de 10 a 15 cm.",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "campo_aguas_fatorp",
    name: "Campo Águas Fator P",
    category: "proteico",
    objective: ["recria", "engorda"],
    performanceObjective: ["medios_ganhos", "grandes_ganhos"],
    pasture: ["verde_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico enriquecido com Fator P para o período das águas. Une proteína verdadeira a estimulantes microbianos ruminais.",
    benefits: [
      "Maximiza o GMD (ganho médio diário) no período das águas",
      "Fator P acelera a digestão da forragem verde",
      "Acelera a engorda e diminui a idade de abate"
    ],
    recommendationNote: "Consumo de 100 a 300 g/animal/dia. Fornecer puro em cochos cobertos (10 a 15 cm por animal).",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "campo_creep_feeding",
    name: "Campo Creep Feeding",
    category: "proteico",
    objective: ["cria"],
    performanceObjective: ["pequenos_ganhos", "medios_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico específico para bezerros mamando no pé (sistema creep-feeding), estimulando o rúmen a se desenvolver precocemente.",
    benefits: [
      "Aumenta o peso do bezerro na desmama",
      "Estimula a adaptação ao cocho de forma amigável",
      "Diminui o estresse do desmame e poupa a matriz"
    ],
    recommendationNote: "Consumo de 15 g inicial chegando a 500 g/animal/dia na desmama. Colocar em cocho exclusivo para bezerros (creep-feeding).",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "campo_creep_feeding_fatorp",
    name: "Campo Creep Feeding Fator P",
    category: "proteico",
    objective: ["cria"],
    performanceObjective: ["medios_ganhos", "grandes_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento proteico premium para bezerros no pé, aditivado com Fator P e Saccharomyces cerevisiae vivos.",
    benefits: [
      "Máximo peso ao desmame com excelente saúde digestiva",
      "Fator P estimula rápido desenvolvimento da microbiota ruminal",
      "Proteína e minerais orgânicos de altíssima qualidade"
    ],
    recommendationNote: "Consumo sugerido de 15 g a 500 g por animal/dia. Fornecer à vontade em cochos privativos para bezerros.",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "campo_cromo_aguas_200",
    name: "Campo Cromo Águas 200",
    category: "proteico",
    objective: ["recria", "engorda"],
    performanceObjective: ["pequenos_ganhos", "medios_ganhos"],
    pasture: ["verde_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico águas enriquecido com cromo e salinomicina, voltado para ganho de carcaça e estabilidade imunitária.",
    benefits: [
      "Cromo orgânico reduz estresse calórico e alimentar",
      "Salinomicina potencializa o ganho de peso e eficiência energética",
      "Ótimo aproveitamento do pasto verde das águas"
    ],
    recommendationNote: "Consumo estimado de 150 a 250 g/animal/dia. Fornecer em cochos cobertos respeitando de 10 a 15 cm por animal.",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "campo_extra",
    name: "Campo Extra",
    category: "proteico",
    objective: ["recria", "engorda"],
    performanceObjective: ["medios_ganhos", "grandes_ganhos"],
    pasture: ["seco_alta", "seco_baixa"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico de alto consumo (300 a 700g), formulado para o período de pré-seca (sementeira) e transição para águas.",
    benefits: [
      "Garante a continuidade de ganho de peso constante no outono/inverno",
      "Corrige carências energéticas e proteicas em pastagem de transição",
      "Proteína de altíssimo valor biológico"
    ],
    recommendationNote: "Consumo de 300 a 700 g/animal/dia. Fornecer puro em cochos cobertos (10 a 15 cm por animal).",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "campo_extra_fatorp",
    name: "Campo Extra Fator P",
    category: "proteico",
    objective: ["recria", "engorda"],
    performanceObjective: ["medios_ganhos", "grandes_ganhos"],
    pasture: ["seco_alta", "seco_baixa"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico de alto consumo para transição, aditivado com Fator P e probióticos ativadores ruminais.",
    benefits: [
      "Fator P eleva de forma expressiva o rendimento alimentar na pré-seca",
      "Maximiza o GMD de garrotes no período de transição ou estiagem",
      "Excelente resposta adaptativa ao pasto fibroso"
    ],
    recommendationNote: "Consumo de 300 a 700 g/animal/dia. Fornecer em cochos cobertos de 10 a 15 cm lineares por cabeça.",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "campo_pre_monta",
    name: "Campo Pré-Monta",
    category: "proteico",
    objective: ["cria"],
    performanceObjective: ["mantenca", "pequenos_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico enriquecido com leveduras e minerais orgânicos de alta tecnologia, específico para fêmeas em pré-estação reprodutiva.",
    benefits: [
      "Aporte de minerais orgânicos e energia para maior fertilidade",
      "Favorece maiores taxas de prenhez e ciclicidade",
      "Estabilidade e equilíbrio fisiológico das receptoras"
    ],
    recommendationNote: "Consumo de 150 a 300 g/animal/dia. Fornecer puro em cocho coberto (10 a 15 cm por animal).",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "campo_pre_monta_fatorp",
    name: "Campo Pré-Monta Fator P",
    category: "proteico",
    objective: ["cria"],
    performanceObjective: ["mantenca", "pequenos_ganhos", "medios_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Mineral proteico premium com Fator P para fêmeas em pré-monta e estação reprodutiva.",
    benefits: [
      "Fator P otimiza a conversão de pastagens de transição em energia reprodutiva",
      "Leveduras ativas garantem sanidade imunitária",
      "Maior eficiência e fixação embrionária em programas de IATF"
    ],
    recommendationNote: "Consumo de 150 a 300 g/animal/dia. Fornecer em cocho coberto respeitando metragem linear.",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "campo_seca",
    name: "Campo Seca",
    category: "proteico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos", "medios_ganhos"],
    pasture: ["seco_alta", "seco_baixa"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico tradicional para o inverno. Proporciona aporte contínuo de nitrogênio para a digestão celular ruminal.",
    benefits: [
      "Evita a perda de peso dos animais no inverno",
      "Estimula a ingestão do capim maduro e seco",
      "Fácil aceitação e consumo estável"
    ],
    recommendationNote: "Consumo estimado de 200 a 500 g/animal/dia. Fornecer em cochos protegidos da chuva (10 a 15 cm por animal).",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "campo_seca_fatorp",
    name: "Campo Seca Fator P",
    category: "proteico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["mantenca", "pequenos_ganhos", "medios_ganhos"],
    pasture: ["seco_alta", "seco_baixa"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico aditivado com Fator P específico para o período de estiagem prolongada.",
    benefits: [
      "Fator P estimula a digestão microbiana da palhada seca",
      "Transforma capim fibroso em carne de forma contínua",
      "Mantém o escore corporal das vacas gestantes"
    ],
    recommendationNote: "Consumo recomendado de 200 a 500 g/animal/dia. Fornecer puro em cochos cobertos (10 a 15 cm por animal).",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "campo_verao_20",
    name: "Campo Verão 20",
    category: "proteico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["pequenos_ganhos", "medios_ganhos"],
    pasture: ["verde_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico específico para águas e verão, enriquecido com cromo e aditivos promotores de crescimento.",
    benefits: [
      "Aproveitamento extremo de pastagens exuberantes no verão",
      "Auxilia no ganho médio diário de recria e terminação",
      "Aporte proteico balanceado de consumo estável"
    ],
    recommendationNote: "Consumo recomendado de 180 a 450 g/animal/dia. Disponibilizar em cocho coberto de 10 a 15 cm lineares por cabeça.",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "concentrado_campo_aguas_fatorp",
    name: "Concentrado Campo Águas Fator P",
    category: "proteico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["medios_ganhos", "grandes_ganhos"],
    pasture: ["verde_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Concentrado proteico mineral vitamínico com Fator P, exclusivo para formulação personalizada de suplementos energéticos ou proteicos a pasto nas águas.",
    benefits: [
      "Permite flexibilidade na fazenda ao misturar com milho/farelos",
      "Fator P otimiza o ganho de carcaça nas águas",
      "Excelente custo de formulação própria"
    ],
    recommendationNote: "Exclusivo para mistura. Recomendado misturar: 60% Concentrado + 26% farelo energético (milho, sorgo) + 14% sal comum.",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "concentrado_campo_seca_fatorp",
    name: "Concentrado Campo Seca Fator P",
    category: "proteico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["medios_ganhos", "grandes_ganhos"],
    pasture: ["seco_alta", "seco_baixa"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Concentrado para elaboração de suplementos de seca, com Fator P e leveduras ativas. Ideal para formulações personalizadas na fazenda.",
    benefits: [
      "Permite formular Campo 40, Campo 50, Campo 60 ou Campo Extra",
      "Fator P estimula a degradação de fibra seca na estiagem",
      "Minimiza custos de frete e ensacamento"
    ],
    recommendationNote: "Uso exclusivo para mistura. Misturar conforme as fórmulas recomendadas no rótulo para obter o produto desejado.",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "fantastico_fatorp",
    name: "Fantástico Fator P",
    category: "proteico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["medios_ganhos", "grandes_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico diferenciado com Fator P. Projetado com consumo regulado de manejo facilitado, permitindo o fornecimento em dias alternados.",
    benefits: [
      "Manejo prático: consumo regulado biologicamente",
      "Combinação de fontes proteicas de liberação lenta no rúmen",
      "Fator P e probióticos integrados para alto ganho de peso"
    ],
    recommendationNote: "Consumo de 150 a 250 g/animal/dia. Fornecer em cochos cobertos (10 a 15 cm por animal) com excelente oferta de pastagem.",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "nucleo_campo_bi_fatorp",
    name: "Núcleo Campo BI Fator P",
    category: "proteico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["medios_ganhos", "grandes_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "grande",
    cochoType: "qualquer",
    frequency: "qualquer",
    description: "Núcleo mineral vitamínico aditivado com Fator P, indicado para o preparo de suplementos e rações a pasto de bovinos de corte.",
    benefits: [
      "Flexibilidade absoluta na criação de dietas de engorda",
      "Fator P estimula a digestão saudável e a sanidade do gado",
      "Concentração ideal de microminerais solúveis"
    ],
    recommendationNote: "Consumo de 30 a 120 g por animal ao dia (misturado na ração de acordo com orientação técnica). Nunca fornecer puro.",
    hasUrea: false,
    hasFatorP: true
  },
  {
    id: "pro_ddg",
    name: "PRÓ-DDG",
    category: "proteico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["medios_ganhos", "grandes_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "grande",
    cochoType: "qualquer",
    frequency: "diaria",
    description: "Núcleo mineral específico para formulação de suplementos proteicos ou proteico-energéticos utilizando coprodutos de milho (DDG/WDG).",
    benefits: [
      "Sinergia perfeita com coprodutos de destilaria de etanol de milho",
      "Contém Fator P e probióticos que protegem contra desvios ruminais",
      "Equilibra as relações minerais e proteicas do DDG"
    ],
    recommendationNote: "Consumo de 100 a 200 g por animal ao dia. Indicado para preparo de proteinados de seca ou águas.",
    hasUrea: false,
    hasFatorP: true
  },
  {
    id: "protene_300_next_mc",
    name: "Protene 300 Next MC",
    category: "proteico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["medios_ganhos", "grandes_ganhos"],
    pasture: ["seco_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico aditivado com Fator 20A, indicado para bovinos de corte durante o período da seca.",
    benefits: [
      "Probióticos e bactérias ativas mantêm o rúmen íntegro na seca",
      "Nitrogênio microbiano de alta segurança",
      "Mantém o desenvolvimento de carcaça e escore corporal de inverno"
    ],
    recommendationNote: "Consumo de 100 a 150 g por 100 kg de peso corporal ao dia. Fornecer em cochos cobertos (10 a 15 cm por animal).",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "protene_concentrado_next_mc",
    name: "Protene Concentrado Next MC",
    category: "proteico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["medios_ganhos", "grandes_ganhos"],
    pasture: ["seco_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Concentrado para produção de mineral proteico ou mineral proteico energético, enriquecido com flavomicina e leveduras.",
    benefits: [
      "Aditivo promotor melhora sensivelmente o GMD do lote",
      "Economia e versatilidade na formulação interna",
      "Estabilidade ruminal sob altos teores de ureia"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia e salinomicina. Não fornecer puro. Misturar conforme as orientações de diluição da ficha técnica.",
    hasUrea: true,
    hasFatorP: false
  },

  // --- LINHA PSAI & RAÇÕES ---
  {
    id: "protene_200_next_mc",
    name: "Protene 200 Next MC",
    category: "proteico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["medios_ganhos", "grandes_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento mineral proteico energético para transição águas/seca ou seca profunda. Enriquecido com salinomicina.",
    benefits: [
      "Aporte maciço de energia e proteína verdadeira",
      "Salinomicina otimiza a digestão da forragem grossa",
      "Excelente custo-benefício de consumo intermediário"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia e salinomicina. Consumo de 220 a 440 g por 100 kg de peso corporal ao dia. Fornecer em cochos cobertos.",
    hasUrea: true,
    hasFatorP: false
  },
  {
    id: "psai_aguas_fatorp",
    name: "PSAI Águas Fator P",
    category: "energetico",
    objective: ["recria", "engorda"],
    performanceObjective: ["grandes_ganhos"],
    pasture: ["verde_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento proteico energético completo de médio consumo para o período das águas. Enriquecido com Fator P e minerais orgânicos.",
    benefits: [
      "Altíssimo ganho de peso a pasto nas águas (acima de 800g/dia)",
      "Combinação de proteína e energia para acelerar a terminação",
      "Fator P eleva a eficiência da flora digestiva"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo médio de 0,3% a 0,4% do peso vivo (1 a 1,5 kg/animal ao dia). Requer cochos cobertos com 30 a 40 cm por animal.",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "psai_creep_feeding_fatorp",
    name: "PSAI Creep Feeding Fator P",
    category: "energetico",
    objective: ["cria"],
    performanceObjective: ["grandes_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento proteico energético de alto padrão para bezerros mamando no pé, aditivado com Fator P para máxima conversão do rúmen em formação.",
    benefits: [
      "Acelera a transição ruminal de forma extremamente saudável",
      "Antecipa a desmama com bezerros até 30kg mais pesados",
      "Altos teores de aminoácidos e minerais quelatados"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo recomendado de 0,5 a 1,5 kg por animal ao dia. Fornecer em cochos com cercado privativo para bezerros.",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "psai_extra_fatorp",
    name: "PSAI Extra Fator P",
    category: "energetico",
    objective: ["recria", "engorda"],
    performanceObjective: ["grandes_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento proteico energético para o período de pré-seca ou transição seca-águas, completo com Fator P e minerais orgânicos.",
    benefits: [
      "Garante a continuidade de grandes ganhos de peso no outono",
      "Fator P previne distúrbios digestivos",
      "Combate os efeitos da queda de qualidade proteica das pastagens"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo de 0,3 a 0,4% do peso vivo (1 a 1,5 kg por animal ao dia). Fornecer em cocho coberto com 30 a 40 cm por cabeça.",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "psai_pp14_fatorp",
    name: "PSAI PP14 Fator P",
    category: "energetico",
    objective: ["recria"],
    performanceObjective: ["grandes_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento proteico energético de precisão para recria rápida de fêmeas e novilhas precoces para inseminação a partir dos 14 meses.",
    benefits: [
      "Desenvolvimento corporal acelerado garantindo peso de puberdade precoce",
      "Fator P e minerais orgânicos de alta biodisponibilidade",
      "Melhora expressiva nas taxas de ciclicidade reprodutiva"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo de 0,3% a 0,5% do peso vivo corporal ao dia. Fornecer em cochos com metragem linear de 30 a 40 cm por fêmea.",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "psai_prime_engorda_gp_fatorp",
    name: "PSAI Prime Engorda GP Fator P",
    category: "energetico",
    objective: ["engorda"],
    performanceObjective: ["grandes_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento proteico energético premium para terminação. Enriquecido com gordura protegida e Fator P para acabamento acelerado de carcaça.",
    benefits: [
      "Gordura protegida de passagem ruminal (by-pass) para deposição de gordura subcutânea",
      "Fator P maximiza a eficiência e o ganho médio diário",
      "Excelente rendimento e acabamento de carcaça no pasto"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo estimado de 0,5% a 0,7% do peso vivo ao dia. Requer cocho coberto (30 a 40 cm por animal).",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "psai_prime_termina_aguas_fatorp",
    name: "PSAI Prime Termina Águas Fator P",
    category: "energetico",
    objective: ["engorda"],
    performanceObjective: ["grandes_ganhos"],
    pasture: ["verde_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento proteico energético avançado para terminação de animais a pasto durante o período chuvoso.",
    benefits: [
      "Acelera a engorda no pasto verde exuberante das águas",
      "Fator P e microrganismos vivos promovem digestão exemplar",
      "Substitui dietas complexas com facilidade operacional"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo de 0,3% a 0,5% do peso vivo ao dia. Fornecer em cochos cobertos protegidos de enxurradas.",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "psai_seca_fatorp",
    name: "PSAI Seca Fator P",
    category: "energetico",
    objective: ["recria", "engorda"],
    performanceObjective: ["grandes_ganhos"],
    pasture: ["seco_alta", "seco_baixa"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Suplemento proteico energético de inverno aditivado com Fator P, desenvolvido para promover grandes ganhos de peso mesmo na seca profunda.",
    benefits: [
      "Garante ganho de peso corporal expressivo no pasto seco do inverno",
      "Fator P estimula degradação microbiana de volumoso seco",
      "Proteínas nobres associadas a minerais quelatados"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo estimado de 0,3% a 0,4% do peso vivo ao dia (1 a 1,5 kg por cabeça). Fornecer em cochos cobertos.",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "racao_bovinos_16_fatorp",
    name: "Ração Bovinos 16% Fator P",
    category: "energetico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["grandes_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Ração balanceada de pronto uso com 16% de proteína bruta, enriquecida com minerais essenciais, aminoácidos e o aditivo biológico Fator P.",
    benefits: [
      "Alta digestibilidade e energia para recria ou confinamento",
      "Fator P assegura proteção imunitária e estabilidade ruminal",
      "Pronta para uso: fornece minerais e vitaminas na dose exata"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo médio de 1,8 a 7,0 kg por animal ao dia. Fornecer em cocho coberto (40 a 60 cm lineares por cabeça).",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "racao_bovinos_18_fatorp",
    name: "Ração Bovinos 18% Fator P",
    category: "energetico",
    objective: ["cria", "recria", "engorda"],
    performanceObjective: ["grandes_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Ração completa de pronto uso com 18% de proteína bruta, aditivada com Fator P para bovinos de corte sob alta exigência nutricional.",
    benefits: [
      "Elevado teor proteico de alto valor biológico",
      "Fator P otimiza conversão alimentar e saúde geral do lote",
      "Indicado para sistemas intensivos (semi-confinamento e confinamento)"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia. Consumo médio de 1,8 a 7,0 kg por animal ao dia. Requer cocho coberto com espaçamento adequado.",
    hasUrea: true,
    hasFatorP: true
  },
  {
    id: "racao_tip_fatorp",
    name: "Ração TIP Fator P",
    category: "energetico",
    objective: ["engorda"],
    performanceObjective: ["grandes_ganhos"],
    pasture: ["verde_alta", "seco_alta"],
    cochoSize: "grande",
    cochoType: "coberto",
    frequency: "diaria",
    description: "Ração especial para Terminação Intensiva a Pasto (TIP), formulada com aditivos, leveduras e minerais orgânicos para engorda de altíssimo ganho.",
    benefits: [
      "Permite terminar animais a pasto com excelente acabamento e rapidez",
      "Evita acidose metabólica devido ao complexo tamponante integrado",
      "Substitui o confinamento fechado tradicional com ganho logístico enorme"
    ],
    recommendationNote: "ATENÇÃO: Contém ureia e salinomicina. Consumo de 0,5% a 1,5% do peso vivo ao dia. Fornecer em cochos cobertos com metragem de 40 a 60 cm por animal.",
    hasUrea: true,
    hasFatorP: true
  }
];
