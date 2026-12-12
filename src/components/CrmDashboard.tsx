import React, { useState, useEffect } from "react";
import { 
  UserPlus, Search, Filter, Edit2, Trash2, Calendar, FileText, 
  MapPin, User, ShoppingCart, MessageSquare, Download, Upload, CheckCircle2, AlertCircle 
} from "lucide-react";
import { Client, ClientStatus } from "../types.js";
import { collection, getDocs, doc, setDoc, deleteDoc, updateDoc, query, orderBy } from "firebase/firestore";
import { db, seedInitialClientsIfNeeded, handleFirestoreError, OperationType } from "../firebase.js";

// Sample Pre-populated data for a livestock salesperson / representative
const INITIAL_CLIENTS: Client[] = [
  {
    id: "c1",
    name: "Fazenda Santa Maria (Antônio Silva)",
    status: "Ativo",
    latestMessages: "Enviado orçamento de Campo Seca Fator P para o período de inverno. Cliente solicitou prazo de 30 dias para pagamento das próximas 200 sacas.",
    positioning: "Fazenda de cria intensiva em Presidente Prudente - SP. 1.200 matrizes Nelore. Cochos bem dimensionados e cobertos.",
    lastPurchaseDate: "2026-06-15",
    lastPurchaseProducts: "Premiphos Monta Fator P (150 sacas), Campo Águas Fator P (50 sacas)",
    representative: "Carlos Ramos",
    createdAt: "2026-01-10",
    createdBy: "carlos"
  },
  {
    id: "c2",
    name: "Grupo Agro Recanto Gaúcho",
    status: "Negociação",
    latestMessages: "Marcada visita técnica zootécnica para regular os cochos descobertos e alinhar o lote piloto para a fase de recria rápida.",
    positioning: "Recria e engorda de machos cruzados em Rio Verde - GO. Pastagem rotacionada de Brachiaria brizantha.",
    lastPurchaseDate: "2026-05-10",
    lastPurchaseProducts: "Araguaia 80 20A (120 sacas)",
    representative: "Carlos Ramos",
    createdAt: "2026-02-14",
    createdBy: "carlos"
  },
  {
    id: "c3",
    name: "Sítio Bela Vista (Seu Geraldo)",
    status: "Frio",
    latestMessages: "Tentei contato para apresentar o Araguaia 60 (seguro para o cocho descoberto dele no verão), mas não retornou as ligações.",
    positioning: "Produtor familiar de cria em Uberlândia - MG. 150 cabeças de gado. Estrutura simples, cochos pequenos e descobertos.",
    lastPurchaseDate: "2026-01-20",
    lastPurchaseProducts: "Campo Seca (30 sacas)",
    representative: "Mariana Sousa",
    createdAt: "2026-01-20",
    createdBy: "mariana"
  },
  {
    id: "c4",
    name: "Estância Vale Verde (Dra. Helena)",
    status: "Lead",
    latestMessages: "Enviado catálogo completo de confinamento e suplementos energéticos via WhatsApp. Mostrou grande interesse na Ração TIP Fator P.",
    positioning: "Terminação intensiva em confinamento e semi-confinamento em Araçatuba - SP. Capacidade para 800 cabeças estáticas.",
    lastPurchaseDate: "",
    lastPurchaseProducts: "Nenhuma compra realizada ainda.",
    representative: "Mariana Sousa",
    createdAt: "2026-06-28",
    createdBy: "mariana"
  }
];

interface CrmDashboardProps {
  user: {
    name: string;
    role: string;
    email: string;
    username?: string;
  };
}

export default function CrmDashboard({ user }: CrmDashboardProps) {
  const isUserAdmin = user.role === "Administrador" || user.username === "randal";

  const getClientOwner = (client: Client): string => {
    if (client.createdBy) return client.createdBy;
    const rep = client.representative?.toLowerCase() || "";
    if (rep.includes("mariana")) return "mariana";
    if (rep.includes("carlos")) return "carlos";
    return "carlos";
  };

  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<ClientStatus | "Todos">("Todos");
  const [repFilter, setRepFilter] = useState<string>("Todos");
  
  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  
  // New/Edit Client inputs
  const [name, setName] = useState("");
  const [status, setStatus] = useState<ClientStatus>("Lead");
  const [latestMessages, setLatestMessages] = useState("");
  const [positioning, setPositioning] = useState("");
  const [lastPurchaseDate, setLastPurchaseDate] = useState("");
  const [lastPurchaseProducts, setLastPurchaseProducts] = useState("");
  const [representative, setRepresentative] = useState("");

  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Load clients from Firebase Firestore with fallback to LocalStorage
  useEffect(() => {
    const fetchClients = async () => {
      setIsLoading(true);
      try {
        // Seed initial presets if the collection is empty
        await seedInitialClientsIfNeeded(INITIAL_CLIENTS);

        // Retrieve from Firestore
        const clientsCol = collection(db, "clients");
        const snapshot = await getDocs(clientsCol);
        const list: Client[] = [];
        snapshot.forEach(doc => {
          list.push({ id: doc.id, ...doc.data() } as Client);
        });
        
        // Sort alphabetically by client name
        list.sort((a, b) => a.name.localeCompare(b.name));

        setClients(list);
        localStorage.setItem("premix_clients", JSON.stringify(list));
      } catch (err) {
        console.error("Error fetching clients from Firestore:", err);
        showNotification("error", "Operando no Modo Offline. Carregando dados locais.");
        const stored = localStorage.getItem("premix_clients");
        if (stored) {
          try {
            setClients(JSON.parse(stored));
          } catch (e) {
            setClients(INITIAL_CLIENTS);
          }
        } else {
          setClients(INITIAL_CLIENTS);
        }
        try {
          handleFirestoreError(err, OperationType.LIST, "clients");
        } catch (e) {
          console.warn("Firestore error logged:", e);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchClients();
  }, []);

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  // Open form for a new client
  const handleOpenCreate = () => {
    setEditingClient(null);
    setName("");
    setStatus("Lead");
    setLatestMessages("");
    setPositioning("");
    setLastPurchaseDate("");
    setLastPurchaseProducts("");
    setRepresentative(isUserAdmin ? "" : user.name);
    setIsFormOpen(true);
  };

  // Open form for editing an existing client
  const handleOpenEdit = (client: Client) => {
    setEditingClient(client);
    setName(client.name);
    setStatus(client.status);
    setLatestMessages(client.latestMessages);
    setPositioning(client.positioning);
    setLastPurchaseDate(client.lastPurchaseDate);
    setLastPurchaseProducts(client.lastPurchaseProducts);
    setRepresentative(client.representative);
    setIsFormOpen(true);
  };

  // Submit client create/edit to Firestore
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showNotification("error", "O nome do cliente é obrigatório.");
      return;
    }

    setIsActionLoading(true);
    const finalRep = isUserAdmin ? (representative || "Sem Representante") : user.name;
    const creatorUsername = isUserAdmin ? (editingClient ? getClientOwner(editingClient) : user.username || "randal") : user.username || "unknown";

    try {
      if (editingClient) {
        // Update in Firestore
        const clientRef = doc(db, "clients", editingClient.id);
        const updatedFields = {
          name,
          status,
          latestMessages,
          positioning,
          lastPurchaseDate,
          lastPurchaseProducts: lastPurchaseProducts || "Nenhuma compra realizada.",
          representative: finalRep,
          createdBy: creatorUsername
        };
        await updateDoc(clientRef, updatedFields);

        // Update local state
        const updatedList = clients.map(c => {
          if (c.id === editingClient.id) {
            return { ...c, ...updatedFields };
          }
          return c;
        });
        setClients(updatedList);
        localStorage.setItem("premix_clients", JSON.stringify(updatedList));
        showNotification("success", "Cliente atualizado com sucesso no Firebase!");
      } else {
        // Create in Firestore
        const id = "client_" + Date.now();
        const newClient: Client = {
          id,
          name,
          status,
          latestMessages,
          positioning,
          lastPurchaseDate,
          lastPurchaseProducts: lastPurchaseProducts || "Nenhuma compra realizada.",
          representative: finalRep,
          createdBy: creatorUsername,
          createdAt: new Date().toISOString().split("T")[0]
        };
        await setDoc(doc(db, "clients", id), newClient);

        // Update local state
        const updatedList = [newClient, ...clients];
        setClients(updatedList);
        localStorage.setItem("premix_clients", JSON.stringify(updatedList));
        showNotification("success", "Novo cliente cadastrado com sucesso no Firebase!");
      }
      setIsFormOpen(false);
    } catch (err) {
      console.error("Error saving client to Firestore:", err);
      showNotification("error", "Erro de conexão Firebase. Produtor salvo apenas localmente.");
      
      // Fallback local save
      const id = editingClient ? editingClient.id : "client_" + Date.now();
      const clientData: Client = {
        id,
        name,
        status,
        latestMessages,
        positioning,
        lastPurchaseDate,
        lastPurchaseProducts: lastPurchaseProducts || "Nenhuma compra realizada.",
        representative: finalRep,
        createdBy: creatorUsername,
        createdAt: editingClient ? editingClient.createdAt : new Date().toISOString().split("T")[0]
      };
      
      const updatedList = editingClient 
        ? clients.map(c => c.id === editingClient.id ? clientData : c)
        : [clientData, ...clients];
        
      setClients(updatedList);
      localStorage.setItem("premix_clients", JSON.stringify(updatedList));
      setIsFormOpen(false);

      try {
        handleFirestoreError(err, editingClient ? OperationType.UPDATE : OperationType.CREATE, editingClient ? `clients/${editingClient.id}` : "clients");
      } catch (e) {
        console.warn("Firestore error logged:", e);
      }
    } finally {
      setIsActionLoading(false);
    }
  };

  // Delete client from Firestore
  const handleDelete = async (id: string) => {
    if (window.confirm("Tem certeza que deseja remover este cliente?")) {
      setIsActionLoading(true);
      try {
        await deleteDoc(doc(db, "clients", id));
        const filtered = clients.filter(c => c.id !== id);
        setClients(filtered);
        localStorage.setItem("premix_clients", JSON.stringify(filtered));
        showNotification("success", "Cliente removido com sucesso do Firebase.");
      } catch (err) {
        console.error("Error deleting client from Firestore:", err);
        showNotification("error", "Erro de conexão Firebase. Produtor removido apenas localmente.");
        const filtered = clients.filter(c => c.id !== id);
        setClients(filtered);
        localStorage.setItem("premix_clients", JSON.stringify(filtered));
        try {
          handleFirestoreError(err, OperationType.DELETE, `clients/${id}`);
        } catch (e) {
          console.warn("Firestore error logged:", e);
        }
      } finally {
        setIsActionLoading(false);
      }
    }
  };

  // Export database to JSON
  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(clients, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Premix_Clientes_Backup_${new Date().toISOString().split("T")[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showNotification("success", "Backup dos clientes exportado com sucesso!");
  };

  // Import database from JSON and synchronize to Firestore
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].name !== undefined) {
          setIsActionLoading(true);
          
          const { writeBatch, doc } = await import("firebase/firestore");
          const batch = writeBatch(db);
          const sanitized: Client[] = [];
          
          for (const client of parsed) {
            const id = client.id || "client_" + Math.random().toString(36).substr(2, 9);
            const docRef = doc(db, "clients", id);
            const clientData = {
              ...client,
              id,
              createdAt: client.createdAt || new Date().toISOString().split("T")[0]
            };
            batch.set(docRef, clientData);
            sanitized.push(clientData);
          }
          
          await batch.commit();
          
          setClients(sanitized);
          localStorage.setItem("premix_clients", JSON.stringify(sanitized));
          showNotification("success", `${parsed.length} Clientes importados e salvos no Firebase com sucesso!`);
        } else {
          showNotification("error", "Formato de arquivo inválido. Certifique-se de que é um JSON de clientes Premix válido.");
        }
      } catch (err) {
        console.error("Error importing data to Firestore:", err);
        showNotification("error", "Erro de conexão Firebase. Dados importados localmente.");
        try {
          handleFirestoreError(err, OperationType.WRITE, "clients");
        } catch (e) {
          console.warn("Firestore error logged:", e);
        }
      } finally {
        setIsActionLoading(false);
      }
    };
    reader.readAsText(file);
  };

  // Filter by user first (each user should see only their own, admin sees all)
  const userClients = clients.filter(client => {
    if (isUserAdmin) return true;
    return getClientOwner(client) === user.username;
  });

  // Gather unique representatives for the filter dropdown
  const uniqueRepresentatives = Array.from(new Set(userClients.map(c => c.representative).filter(Boolean)));

  // Filter clients based on search and filters
  const filteredClients = userClients.filter(client => {
    const matchesSearch = 
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.representative.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.positioning.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.lastPurchaseProducts.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (client.createdBy || "").toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesStatus = statusFilter === "Todos" || client.status === statusFilter;
    const matchesRep = !isUserAdmin || repFilter === "Todos" || client.representative === repFilter;

    return matchesSearch && matchesStatus && matchesRep;
  });

  const getStatusBadgeColor = (status: ClientStatus) => {
    switch (status) {
      case "Ativo":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Negociação":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Lead":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "Frio":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Perdido":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  return (
    <div id="crm-dashboard-view" className="space-y-6">
      {/* Upper stats / banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-gray-100 rounded-2xl p-6 shadow-xs">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight font-sans">
            Painel Geral de Clientes Pecuários
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Controle de relacionamento, visitas técnicas, compras de nutrição animal PREMIX e status de atendimento no campo.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-export-clients"
            onClick={handleExportData}
            className="flex items-center gap-2 text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 px-3 py-2.5 rounded-xl transition duration-200"
            title="Exportar Clientes para Backup JSON"
          >
            <Download className="w-4 h-4" />
            Backup JSON
          </button>
          
          <label className="flex items-center gap-2 text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 px-3 py-2.5 rounded-xl cursor-pointer transition duration-200" title="Restaurar Clientes de Backup JSON">
            <Upload className="w-4 h-4" />
            Restaurar
            <input 
              id="file-import-clients"
              type="file" 
              accept=".json" 
              onChange={handleImportData} 
              className="hidden" 
            />
          </label>

          <button
            id="btn-register-client"
            onClick={handleOpenCreate}
            className="flex items-center gap-2 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 rounded-xl shadow-xs transition duration-200 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Cadastrar Produtor
          </button>
        </div>
      </div>

      {/* Notification toast */}
      {notification && (
        <div 
          id="crm-notification-banner"
          className={`flex items-center gap-3 border rounded-xl p-4 shadow-md transition duration-300 ${
            notification.type === "success" 
              ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {notification.type === "success" ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
          <span className="text-sm font-medium">{notification.message}</span>
        </div>
      )}

      {/* Filter and search bar */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search box */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              id="search-client-input"
              type="text"
              placeholder="Buscar por fazenda, produtor, produtos comprados ou representante..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-sm bg-gray-50 hover:bg-gray-100/50 focus:bg-white text-gray-800 border border-gray-200 pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition duration-200"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap md:flex-nowrap gap-2 items-center">
            {/* Status dropdown */}
            <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl">
              <Filter className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-xs text-gray-500 font-medium">Status:</span>
              <select
                id="filter-status-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="text-xs text-gray-800 font-semibold bg-transparent focus:outline-none border-none pr-2 cursor-pointer"
              >
                <option value="Todos">Todos</option>
                <option value="Ativo">Ativo</option>
                <option value="Negociação">Negociação</option>
                <option value="Lead">Lead</option>
                <option value="Frio">Frio</option>
                <option value="Perdido">Perdido</option>
              </select>
            </div>

            {/* Rep dropdown */}
            {isUserAdmin && (
              <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl">
                <User className="w-3.5 h-3.5 text-gray-400" />
                <span className="text-xs text-gray-500 font-medium">Representante:</span>
                <select
                  id="filter-rep-select"
                  value={repFilter}
                  onChange={(e) => setRepFilter(e.target.value)}
                  className="text-xs text-gray-800 font-semibold bg-transparent focus:outline-none border-none pr-2 cursor-pointer"
                >
                  <option value="Todos">Todos</option>
                  {uniqueRepresentatives.map(rep => (
                    <option key={rep} value={rep}>{rep}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Total stats */}
        <div className="flex gap-4 border-t border-gray-100 pt-3 text-xs text-gray-500 font-medium">
          <div>Resultados: <span className="font-semibold text-gray-800">{filteredClients.length}</span> produtor(es)</div>
          <div>Ativos: <span className="font-semibold text-emerald-600">{userClients.filter(c => c.status === "Ativo").length}</span></div>
          <div>Em Negociação: <span className="font-semibold text-blue-600">{userClients.filter(c => c.status === "Negociação").length}</span></div>
        </div>
      </div>

      {/* Add / Edit Form Modal-like drawer overlay */}
      {isFormOpen && (
        <div id="client-form-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white border border-gray-200 rounded-2xl w-full max-w-2xl shadow-xl animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                {editingClient ? "Editar Ficha de Produtor" : "Cadastrar Novo Produtor Pecuário"}
              </h3>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-xl cursor-pointer"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Client Name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700">Nome do Produtor / Fazenda *</label>
                  <input
                    id="form-client-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Fazenda Três Rios (Seu Joaquim)"
                    className="w-full text-sm bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-500 focus:bg-white"
                  />
                </div>

                {/* Status */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700">Status do Relacionamento</label>
                  <select
                    id="form-client-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ClientStatus)}
                    className="w-full text-sm bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-500 focus:bg-white cursor-pointer"
                  >
                    <option value="Lead">Lead (Contato Inicial)</option>
                    <option value="Negociação">Negociação (Orçamento Enviado)</option>
                    <option value="Ativo">Ativo (Comprando Regularmente)</option>
                    <option value="Frio">Frio (Sem retorno recente)</option>
                    <option value="Perdido">Perdido (Cancelado / Concorrente)</option>
                  </select>
                </div>

                {/* Representative */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700">Representante / Vendedor</label>
                  <input
                    id="form-client-rep"
                    type="text"
                    value={isUserAdmin ? representative : user.name}
                    onChange={(e) => setRepresentative(e.target.value)}
                    disabled={!isUserAdmin}
                    placeholder="Ex: Carlos Ramos"
                    className="w-full text-sm bg-gray-50 disabled:opacity-75 disabled:text-gray-500 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-500 focus:bg-white"
                  />
                </div>

                {/* Last Purchase Date */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700">Data da Última Compra</label>
                  <input
                    id="form-client-purchase-date"
                    type="date"
                    value={lastPurchaseDate}
                    onChange={(e) => setLastPurchaseDate(e.target.value)}
                    className="w-full text-sm bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-500 focus:bg-white cursor-pointer"
                  />
                </div>
              </div>

              {/* Last Purchase Products */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700">Produtos da Última Compra</label>
                <input
                  id="form-client-purchase-products"
                  type="text"
                  value={lastPurchaseProducts}
                  onChange={(e) => setLastPurchaseProducts(e.target.value)}
                  placeholder="Ex: Premiphos Cria Fator P (200 sacas)"
                  className="w-full text-sm bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              {/* Positioning (Structure, Pastures, Breed) */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700">Posicionamento (Estrutura, Pastos, Rebanho, Região)</label>
                <textarea
                  id="form-client-positioning"
                  rows={2}
                  value={positioning}
                  onChange={(e) => setPositioning(e.target.value)}
                  placeholder="Ex: 500 matrizes de corte, pastagem seca de Brachiaria, cocho descoberto com 15 metros, localizado em Araçatuba - SP."
                  className="w-full text-sm bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              {/* Latest Messages Sent */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700">Últimas Mensagens Enviadas / Registro de Atendimento</label>
                <textarea
                  id="form-client-messages"
                  rows={3}
                  value={latestMessages}
                  onChange={(e) => setLatestMessages(e.target.value)}
                  placeholder="Registre as últimas conversas, envio de propostas ou observações técnicas de visitas..."
                  className="w-full text-sm bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="text-xs font-medium text-gray-600 hover:text-gray-800 px-4 py-2.5 border border-gray-200 rounded-xl transition duration-200 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  id="btn-save-client-form"
                  type="submit"
                  className="text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 rounded-xl shadow-xs transition duration-200 cursor-pointer"
                >
                  {editingClient ? "Salvar Alterações" : "Cadastrar Produtor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Clients grid layout - highly professional CRM style */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-white border border-gray-100 rounded-2xl shadow-xs">
          <div className="relative">
            <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold text-gray-800">Carregando Banco de Dados Premix...</p>
            <p className="text-xs text-gray-500 font-mono">Buscando cadastros de produtores no Firebase Firestore...</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5" id="clients-list-container">
          {filteredClients.length > 0 ? (
            filteredClients.map(client => (
              <div 
                key={client.id}
                className="bg-white border border-gray-100 hover:border-emerald-200 rounded-2xl p-6 shadow-xs hover:shadow-sm transition duration-300 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Header card info */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-base font-bold text-gray-900 leading-snug">{client.name}</h4>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="inline-flex items-center gap-1 text-xs text-gray-400 font-mono">
                          <User className="w-3 h-3" />
                          Rep: {client.representative}
                        </span>
                        {isUserAdmin && (
                          <span className="inline-flex items-center text-[10px] bg-emerald-50 text-emerald-700 font-semibold border border-emerald-100 rounded-md px-1.5 py-0.5" title="Nome de usuário criador do cadastro">
                            Usuário: {getClientOwner(client)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className={`text-[10px] font-bold px-2 py-1 border rounded-lg ${getStatusBadgeColor(client.status)}`}>
                        {client.status}
                      </span>
                      <button
                        onClick={() => handleOpenEdit(client)}
                        className="text-gray-400 hover:text-emerald-600 p-1 rounded-lg hover:bg-emerald-50 transition duration-150 cursor-pointer"
                        title="Editar ficha"
                        disabled={isActionLoading}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(client.id)}
                        className="text-gray-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition duration-150 cursor-pointer"
                        title="Excluir cadastro"
                        disabled={isActionLoading}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Main sections block */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-b border-gray-50 py-4 text-xs">
                    {/* Positioning info */}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1 font-semibold text-gray-700">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Estrutura & Posicionamento</span>
                      </div>
                      <p className="text-gray-600 leading-relaxed pl-4.5 italic">
                        {client.positioning || "Sem posicionamento cadastrado."}
                      </p>
                    </div>

                    {/* Last Purchase info */}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1 font-semibold text-gray-700">
                        <ShoppingCart className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Última Compra</span>
                      </div>
                      <div className="pl-4.5 text-gray-600 space-y-1">
                        <p className="font-medium text-gray-800">{client.lastPurchaseProducts}</p>
                        {client.lastPurchaseDate && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-gray-400 font-mono">
                            <Calendar className="w-2.5 h-2.5" />
                            {client.lastPurchaseDate}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Messages sent record */}
                  <div className="space-y-1.5 bg-gray-50/50 hover:bg-gray-50 border border-gray-100 rounded-xl p-4 transition duration-200">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Registro de Últimas Mensagens / Contato</span>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed pl-1">
                      {client.latestMessages || "Nenhuma mensagem registrada."}
                    </p>
                  </div>
                </div>

                {/* Footer info */}
                <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono mt-4 pt-2 border-t border-gray-50">
                  <span>Cadastrado em: {client.createdAt}</span>
                  <span className="text-emerald-600 font-semibold hover:underline cursor-pointer" onClick={() => handleOpenEdit(client)}>
                    Ver Ficha Completa &rarr;
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full bg-white border border-dashed border-gray-200 rounded-2xl p-12 text-center text-gray-500">
              <FileText className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <h4 className="text-base font-bold text-gray-700 mb-1">Nenhum produtor encontrado</h4>
              <p className="text-sm text-gray-400 max-w-md mx-auto">
                Ajuste sua busca ou filtros na barra de cima para localizar o cliente pecuário procurado.
              </p>
              <button
                onClick={handleOpenCreate}
                className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 px-4 py-2 rounded-xl transition cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Cadastrar Produtor
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
