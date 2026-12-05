import { useState } from 'react';
import { Bot, CheckCheck, Loader2, AlertCircle, Send, PlusCircle, RefreshCw } from 'lucide-react';
import { AuthForm } from './AuthForm';

export default function WhatsAppSimulator({
  session,
  messages,
  apiStatus,
  apiError,
  onAuthenticate,
  onConsultarStatus,
  onCriarPedido,
  onResponderSugestao,
  onConfirmarLembrete,
  onRetry,
}) {
  const [showNewOrderForm, setShowNewOrderForm] = useState(false);
  const [especialidade, setEspecialidade] = useState('');
  const [observacao, setObservacao] = useState('');
  const [formError, setFormError] = useState('');

  function handleNewOrderSubmit(e) {
    e.preventDefault();
    if (!especialidade) {
      setFormError('Selecione uma especialidade médica.');
      return;
    }
    if (observacao.trim().length < 5) {
      setFormError('Descreva brevemente o encaminhamento (mín. 5 caracteres).');
      return;
    }
    setFormError('');
    onCriarPedido({ especialidade, observacao });
    setEspecialidade('');
    setObservacao('');
    setShowNewOrderForm(false);
  }

  return (
    <div className="flex flex-col h-[640px] bg-[#efeae2] rounded-2xl border border-slate-300 shadow-lg overflow-hidden">
      {/* Cabeçalho estilo WhatsApp */}
      <div className="bg-[#075e54] text-white px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-emerald-100 text-[#075e54] flex items-center justify-center font-bold">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="font-semibold text-sm">HackGov SUS · Assistente IA</h2>
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            </div>
            <p className="text-[11px] text-emerald-100">
              {apiStatus === 'loading' ? 'digitando / consultando base SUS...' : 'online · conta oficial'}
            </p>
          </div>
        </div>
        <span className="text-[10px] bg-white/15 px-2 py-0.5 rounded-full">WhatsApp Sim</span>
      </div>

      {/* Área de Conversa */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {!session ? (
          <AuthForm
            onAuthenticate={onAuthenticate}
            loading={apiStatus === 'loading'}
            apiError={apiError}
          />
        ) : (
          <>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-xs ${
                  msg.sender === 'user'
                    ? 'ml-auto bg-[#d9fdd3] text-slate-800 rounded-tr-none'
                    : 'mr-auto bg-white text-slate-800 rounded-tl-none'
                }`}
              >
                <p className="whitespace-pre-line leading-relaxed text-[13px]">{msg.text}</p>

                {/* Botões interativos para Sugestão Proativa (S-03) */}
                {msg.actionType === 'SUGESTAO_S03' && !msg.resolved && (
                  <div className="mt-2.5 pt-2 border-t border-slate-100 flex gap-2">
                    <button
                      onClick={() => onResponderSugestao(msg.id, msg.payload, true)}
                      disabled={apiStatus === 'loading'}
                      className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 cursor-pointer"
                    >
                      Aceitar Vaga
                    </button>
                    <button
                      onClick={() => onResponderSugestao(msg.id, msg.payload, false)}
                      disabled={apiStatus === 'loading'}
                      className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium hover:bg-slate-200 cursor-pointer"
                    >
                      Recusar
                    </button>
                  </div>
                )}

                {/* Botão interativo para Lembrete (S-06) */}
                {msg.actionType === 'LEMBRETE_S06' && !msg.resolved && (
                  <div className="mt-2.5 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => onConfirmarLembrete(msg.id)}
                      disabled={apiStatus === 'loading'}
                      className="w-full py-1.5 px-2.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 cursor-pointer"
                    >
                      Confirmar Presença na Unidade
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-slate-400">
                  <span>{msg.time}</span>
                  {msg.sender === 'user' && <CheckCheck className="w-3.5 h-3.5 text-sky-500" />}
                </div>
              </div>
            ))}

            {/* Estado explícito: CARREGANDO */}
            {apiStatus === 'loading' && (
              <div className="mr-auto bg-white/90 text-slate-600 rounded-2xl rounded-tl-none px-3.5 py-2 text-xs flex items-center gap-2 shadow-xs">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                <span>Processando requisição na API HackGov...</span>
              </div>
            )}

            {/* Estado explícito: FALHA */}
            {apiStatus === 'error' && apiError && (
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-800 flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Falha na integração</p>
                    <p className="mt-0.5">{apiError}</p>
                  </div>
                </div>
                {onRetry && (
                  <button
                    onClick={onRetry}
                    className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded bg-rose-100 hover:bg-rose-200 text-rose-800 font-medium cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Tentar
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Formulário inline opcional para Novo Pedido Médico */}
      {session && showNewOrderForm && (
        <form
          onSubmit={handleNewOrderSubmit}
          className="bg-white border-t border-slate-200 p-3 space-y-2.5 shrink-0"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Novo Pedido Médico</span>
            <button
              type="button"
              onClick={() => setShowNewOrderForm(false)}
              className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              Fechar
            </button>
          </div>

          <select
            value={especialidade}
            onChange={(e) => setEspecialidade(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
          >
            <option value="">Selecione a especialidade...</option>
            <option value="Dermatologia">Dermatologia</option>
            <option value="Oftalmologia">Oftalmologia</option>
            <option value="Endocrinologia">Endocrinologia</option>
            <option value="ERRO_SIMULADO">Simular Indisponibilidade (Erro 503)</option>
          </select>

          <input
            type="text"
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
            placeholder="Motivo / número da guia médica..."
            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300"
          />

          {formError && <p className="text-[11px] text-rose-600">{formError}</p>}

          <button
            type="submit"
            disabled={apiStatus === 'loading'}
            className="w-full py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Enviar Solicitação
          </button>
        </form>
      )}

      {/* Barra de Ações Rápidas do Cidadão */}
      {session && !showNewOrderForm && (
        <div className="bg-[#f0f2f5] p-2.5 border-t border-slate-200 flex items-center gap-2 shrink-0">
          <button
            onClick={onConsultarStatus}
            disabled={apiStatus === 'loading'}
            className="flex-1 py-2 px-3 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            Consultar Meus Pedidos
          </button>
          <button
            onClick={() => setShowNewOrderForm(true)}
            disabled={apiStatus === 'loading'}
            className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-full bg-[#00a884] text-white text-xs font-medium hover:bg-[#008f6f] disabled:opacity-50 cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Novo Pedido
          </button>
        </div>
      )}
    </div>
  );
}