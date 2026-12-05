import { ShieldCheck, Clock, Sparkles, Bell, AlertTriangle, LogOut, Activity } from 'lucide-react';

export default function ProjectOverview({
  session,
  apiStatus,
  lastSla,
  onTriggerSugestao,
  onTriggerLembrete,
  onTriggerErro,
  onExpireSession,
}) {
  return (
    <div className="flex flex-col justify-between bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 shadow-sm">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold tracking-wide uppercase mb-4">
          <Activity className="w-3.5 h-3.5" />
          GovTech · Saúde Pública (SUS)
        </div>

        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight mb-3">
          HackGov: Radiografia da Triagem
        </h1>

        <p className="text-slate-600 text-sm lg:text-base leading-relaxed mb-6">
          Plataforma inteligente integrada ao WhatsApp para reduzir filas e o absenteísmo no SUS.
          A IA monitora vagas ociosas e envia sugestões proativas, mantendo o cidadão no controle
          total de cada confirmação.
        </p>

        {/* Indicadores do Diagnóstico */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-2xl font-bold text-slate-900">40%</span>
            <p className="text-xs text-slate-500 mt-0.5">
              dos pedidos aguardam mais de 30 dias na fila
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-2xl font-bold text-emerald-600">&lt; 2 min</span>
            <p className="text-xs text-slate-500 mt-0.5">
              SLA máximo de resposta do assistente (S-08)
            </p>
          </div>
        </div>

        {/* Painel de Simulação de Eventos do Backlog */}
        <div className="border-t border-slate-100 pt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Simulador de Gatilhos da API (Testes do Backlog)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              onClick={onTriggerSugestao}
              disabled={!session || apiStatus === 'loading'}
              className="flex items-center gap-2 px-3.5 py-2.5 text-left text-xs font-medium rounded-xl border border-emerald-200 bg-emerald-50/60 text-emerald-800 hover:bg-emerald-100 disabled:opacity-40 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>Disparar Sugestão IA (S-03)</span>
            </button>

            <button
              onClick={onTriggerLembrete}
              disabled={!session || apiStatus === 'loading'}
              className="flex items-center gap-2 px-3.5 py-2.5 text-left text-xs font-medium rounded-xl border border-blue-200 bg-blue-50/60 text-blue-800 hover:bg-blue-100 disabled:opacity-40 transition cursor-pointer"
            >
              <Bell className="w-4 h-4 shrink-0 text-blue-600" />
              <span>Enviar Lembrete 24h (S-06)</span>
            </button>

            <button
              onClick={onTriggerErro}
              disabled={!session || apiStatus === 'loading'}
              className="flex items-center gap-2 px-3.5 py-2.5 text-left text-xs font-medium rounded-xl border border-amber-200 bg-amber-50/60 text-amber-800 hover:bg-amber-100 disabled:opacity-40 transition cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>Forçar Falha na API (503)</span>
            </button>

            <button
              onClick={onExpireSession}
              disabled={!session}
              className="flex items-center gap-2 px-3.5 py-2.5 text-left text-xs font-medium rounded-xl border border-rose-200 bg-rose-50/60 text-rose-800 hover:bg-rose-100 disabled:opacity-40 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0 text-rose-600" />
              <span>Expirar Sessão (S-09)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Telemetria de Integração (Estados explícitos) */}
      <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>{session ? `Sessão ativa: ${session.cidadao.cpfMascarado}` : 'Aguardando login (S-09)'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-slate-400" />
          <span>{lastSla || 'Pronto para testar'}</span>
        </div>
      </div>
    </div>
  );
}