import React, { useState, useEffect } from "react";
import { Cpu, Zap, Activity, History, X, RefreshCw, CheckCircle2 } from "lucide-react";
import { subscribeAiQuota, AiQuotaData, DAILY_FREE_GEMINI_LIMIT } from "../firebase";

interface GlobalAiQuotaWidgetProps {
  compact?: boolean;
}

export default function GlobalAiQuotaWidget({ compact = false }: GlobalAiQuotaWidgetProps) {
  const [quota, setQuota] = useState<AiQuotaData>({
    date: new Date().toISOString().split("T")[0],
    usedCount: 0,
    dailyLimit: DAILY_FREE_GEMINI_LIMIT,
    lastUpdated: new Date().toISOString(),
    history: []
  });
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeAiQuota((data) => {
      setQuota(data);
    });
    return () => unsubscribe();
  }, []);

  const percentage = Math.min(100, Math.round((quota.usedCount / quota.dailyLimit) * 100));
  const remaining = Math.max(0, quota.dailyLimit - quota.usedCount);

  let statusBg = "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";
  let barColor = "bg-emerald-500";
  if (percentage >= 90) {
    statusBg = "bg-red-500/10 border-red-500/30 text-red-400";
    barColor = "bg-red-500";
  } else if (percentage >= 70) {
    statusBg = "bg-amber-500/10 border-amber-500/30 text-amber-400";
    barColor = "bg-amber-500";
  }

  if (compact) {
    return (
      <>
        <button
          onClick={() => setShowModal(true)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition hover:scale-105 cursor-pointer ${statusBg}`}
          title="Ver consumo da cota global da API Gemini em tempo real"
        >
          <Zap className="w-3.5 h-3.5 animate-pulse text-amber-400" />
          <span className="font-semibold font-mono">
            IA: {quota.usedCount} / {quota.dailyLimit}
          </span>
          <div className="w-12 bg-emerald-950/60 rounded-full h-1.5 overflow-hidden border border-emerald-800">
            <div className={`h-full ${barColor} transition-all duration-500`} style={{ width: `${percentage}%` }} />
          </div>
        </button>

        {showModal && <AiQuotaHistoryModal quota={quota} onClose={() => setShowModal(false)} />}
      </>
    );
  }

  return (
    <div className="bg-emerald-900/40 border border-emerald-800/80 rounded-2xl p-4 sm:p-5 shadow-lg backdrop-blur-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-800/60 rounded-xl text-emerald-300 border border-emerald-700/50 shadow-sm">
            <Cpu className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white font-sans">
                Cota Global de Uso da IA (Gemini Gratuito)
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-800 text-emerald-300 border border-emerald-700/60 uppercase">
                Ao Vivo
              </span>
            </div>
            <p className="text-xs text-emerald-300">
              Contador sincronizado em tempo real para todos os consultores do sistema.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-200 bg-emerald-800/60 hover:bg-emerald-700/60 border border-emerald-700/60 rounded-xl transition cursor-pointer self-start sm:self-auto"
        >
          <History className="w-3.5 h-3.5 text-emerald-400" />
          <span>Histórico de Chamadas</span>
        </button>
      </div>

      {/* Progress & Stats */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs font-mono">
          <span className="text-emerald-300 font-semibold">
            Gasto Hoje: <strong className="text-white text-sm">{quota.usedCount.toLocaleString("pt-BR")}</strong> de <strong className="text-white">{quota.dailyLimit.toLocaleString("pt-BR")}</strong> requisições
          </span>
          <span className="text-emerald-400 font-bold">
            {remaining.toLocaleString("pt-BR")} restantes ({100 - percentage}%)
          </span>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-emerald-950/80 rounded-full h-3 p-0.5 border border-emerald-800/80 shadow-inner">
          <div
            className={`h-full rounded-full ${barColor} transition-all duration-700 shadow-sm`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-emerald-400/90 pt-1">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Renova diariamente à meia-noite (00:00)
          </span>
          <span className="font-mono text-[10px]">
            Data da Cota: {quota.date}
          </span>
        </div>
      </div>

      {showModal && <AiQuotaHistoryModal quota={quota} onClose={() => setShowModal(false)} />}
    </div>
  );
}

function AiQuotaHistoryModal({ quota, onClose }: { quota: AiQuotaData; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-emerald-950 border border-emerald-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-emerald-900 bg-emerald-900/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-800/60 rounded-xl text-emerald-400 border border-emerald-700/50">
              <Zap className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Histórico Global da IA</h2>
              <p className="text-xs text-emerald-300">
                Últimas chamadas à API da IA efetuadas por todos os usuários hoje ({quota.date})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-emerald-400 hover:text-white hover:bg-emerald-900/60 rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Summary Card */}
          <div className="grid grid-cols-3 gap-3 text-center bg-emerald-900/30 p-3 rounded-xl border border-emerald-800/60 font-mono">
            <div>
              <span className="text-[10px] text-emerald-400 uppercase block">Limite Diário</span>
              <strong className="text-sm text-white font-bold">{quota.dailyLimit}</strong>
            </div>
            <div className="border-x border-emerald-800/60">
              <span className="text-[10px] text-emerald-400 uppercase block">Usados Hoje</span>
              <strong className="text-sm text-amber-400 font-bold">{quota.usedCount}</strong>
            </div>
            <div>
              <span className="text-[10px] text-emerald-400 uppercase block">Disponíveis</span>
              <strong className="text-sm text-emerald-400 font-bold">{quota.dailyLimit - quota.usedCount}</strong>
            </div>
          </div>

          <h3 className="text-xs font-semibold text-emerald-200 uppercase tracking-wider">
            Registros Recentes de Uso
          </h3>

          {quota.history && quota.history.length > 0 ? (
            <div className="space-y-2">
              {quota.history.map((log, index) => {
                const timeStr = new Date(log.timestamp).toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit"
                });
                return (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-emerald-900/20 border border-emerald-800/40 rounded-xl text-xs"
                  >
                    <div className="space-y-0.5">
                      <p className="font-semibold text-emerald-100">{log.feature}</p>
                      <p className="text-[11px] text-emerald-400">{log.userEmail}</p>
                    </div>
                    <span className="font-mono text-[10px] text-emerald-400 bg-emerald-900/80 px-2 py-1 rounded-md border border-emerald-800">
                      {timeStr}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-emerald-400 text-xs">
              Nenhuma requisição de IA efetuada até o momento no dia de hoje.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-emerald-900 bg-emerald-900/20 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition cursor-pointer"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
}
