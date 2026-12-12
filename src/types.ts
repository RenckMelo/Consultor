export type ClientStatus = "Ativo" | "Frio" | "Lead" | "Perdido" | "Negociação";

export interface Client {
  id: string;
  name: string;
  status: ClientStatus;
  latestMessages: string;
  positioning: string; // Region, size of herd, or pasture characteristics
  lastPurchaseDate: string;
  lastPurchaseProducts: string;
  representative: string; // Sales agent/representative
  createdAt: string;
  createdBy?: string; // Username of the creator
}

export interface AdvisorFilters {
  atividade: "cria" | "recria" | "engorda" | "";
  objetivo: "mantenca" | "pequenos_ganhos" | "medios_ganhos" | "grandes_ganhos" | "";
  pasture: "verde_alta" | "seco_alta" | "seco_baixa" | "";
  frequency: "diariamente" | "2x_semana" | "3x_semana" | "";
  cochoType: "mineral" | "ureiado" | "proteinado" | "proteico_energetico" | "";
  previousYearPerception?: string;
}
