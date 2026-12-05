import { useState } from 'react';
import ProjectOverview from './components/ProjectOverview';
import WhatsAppSimulator from './components/WhatsAppSimulator';
import {
  autenticarCidadao,
  consultarPedidos,
  criarNovoPedido,
  gerarSugestaoProativa,
  confirmarAgendamento,
  confirmarPresencaLembrete,
  expirarSessaoSimulada,
} from './services/api';

function horaAtual() {
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [apiStatus, setApiStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [apiError, setApiError] = useState(null);
  const [lastSla, setLastSla] = useState('');
  const [lastAction, setLastAction] = useState(null);

  function addMessage(sender, text, extra = {}) {
    setMessages((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), sender, text, time: horaAtual(), ...extra },
    ]);
  }

  function resolveMessageAction(msgId) {
    setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, resolved: true } : m)));
  }

  async function runApiCall(fn, retryFn = null) {
    setApiStatus('loading');
    setApiError(null);
    setLastAction(() => retryFn);

    try {
      const res = await fn();
      setApiStatus('success');
      setLastSla(res.sla);
      return res;
    } catch (err) {
      setApiStatus('error');
      setApiError(err.message);
      if (err.status === 401) {
        setSession(null);
      }
      return null;
    }
  }

  async function handleAuthenticate(credenciais) {
    const res = await runApiCall(() => autenticarCidadao(credenciais));
    if (res) {
      setSession(res.data);
      setMessages([
        {
          id: 1,
          sender: 'bot',
          text: `Olá, ${res.data.cidadao.nome}! Autenticação confirmada (${res.data.cidadao.cpfMascarado}).\n\nSou o assistente do HackGov. Como posso ajudar hoje?`,
          time: horaAtual(),
        },
      ]);
    }
  }

  async function handleConsultarStatus() {
    addMessage('user', 'Quero consultar o status dos meus pedidos médicos.');
    const res = await runApiCall(() => consultarPedidos(), handleConsultarStatus);
    if (res) {
      const texto = res.data
        .map(
          (p) =>
            `• ${p.especialidade} (${p.protocolo})\n  Status: ${p.status}\n  ${
              p.dataAgendada
                ? `Data: ${p.dataAgendada}`
                : `Espera estimada: ${p.tempoEstimadoDias} dias`
            }`
        )
        .join('\n\n');
      addMessage('bot', `Aqui está o resumo atualizado da sua fila no SUS:\n\n${texto}`);
    }
  }

  async function handleCriarPedido(dados) {
    addMessage('user', `Solicitar consulta em ${dados.especialidade}.`);
    const res = await runApiCall(() => criarNovoPedido(dados));
    if (res) {
      addMessage(
        'bot',
        `Pedido registrado com sucesso!\nProtocolo: ${res.data.protocolo}\nEspecialidade: ${res.data.especialidade}\nPrevisão atual: ${res.data.tempoEstimadoDias} dias. Avisarei assim que surgir uma vaga compatível.`
      );
    }
  }

  async function handleTriggerSugestao() {
    const res = await runApiCall(() => gerarSugestaoProativa(), handleTriggerSugestao);
    if (res) {
      const s = res.data;
      addMessage(
        'bot',
        `🔔 Nova vaga encontrada (Sugestão IA - S-03)!\n\nEspecialidade: ${s.especialidade}\nUnidade: ${s.unidade}\nProfissional: ${s.medico}\nHorário: ${s.horarioSugerido}\n\nDeseja confirmar este agendamento?`,
        { actionType: 'SUGESTAO_S03', payload: s }
      );
    }
  }

  async function handleResponderSugestao(msgId, sugestao, aceito) {
    resolveMessageAction(msgId);
    if (!aceito) {
      addMessage('user', 'Não posso nesse horário.');
      addMessage('bot', 'Tudo bem! Você continua na sua posição da fila e buscaremos outra data.');
      return;
    }

    addMessage('user', 'Sim, aceito o horário sugerido.');
    const res = await runApiCall(() =>
      confirmarAgendamento(sugestao.pedidoId, sugestao.horarioSugerido)
    );
    if (res) {
      addMessage(
        'bot',
        `✅ Agendamento confirmado!\nProtocolo: ${res.data.protocolo}\nData: ${res.data.dataAgendada}\nLocal: ${res.data.unidade}`
      );
    }
  }

  function handleTriggerLembrete() {
    addMessage(
      'bot',
      `⏰ Lembrete HackGov (S-06): Sua consulta de Ortopedia está próxima (10/12/2026 às 14:30). Confirma sua presença para evitarmos faltas?`,
      { actionType: 'LEMBRETE_S06' }
    );
  }

  async function handleConfirmarLembrete(msgId) {
    resolveMessageAction(msgId);
    addMessage('user', 'Confirmo minha presença.');
    const res = await runApiCall(() => confirmarPresencaLembrete());
    if (res) {
      addMessage(
        'bot',
        `Presença confirmada para o protocolo ${res.data.protocolo}. Apresente seu documento com foto 15 minutos antes.`
      );
    }
  }

  function handleExpireSession() {
    expirarSessaoSimulada();
    addMessage(
      'bot',
      '⚠️ [Simulação S-09] O tempo limite da sessão expirou. Clique em "Consultar Meus Pedidos" para testar o bloqueio de segurança.'
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 flex">
          <ProjectOverview
            session={session}
            apiStatus={apiStatus}
            lastSla={lastSla}
            onTriggerSugestao={handleTriggerSugestao}
            onTriggerLembrete={handleTriggerLembrete}
            onTriggerErro={() =>
              handleCriarPedido({ especialidade: 'ERRO_SIMULADO', observacao: 'Teste de falha' })
            }
            onExpireSession={handleExpireSession}
          />
        </div>

        <div className="lg:col-span-6">
          <WhatsAppSimulator
            session={session}
            messages={messages}
            apiStatus={apiStatus}
            apiError={apiError}
            onAuthenticate={handleAuthenticate}
            onConsultarStatus={handleConsultarStatus}
            onCriarPedido={handleCriarPedido}
            onResponderSugestao={handleResponderSugestao}
            onConfirmarLembrete={handleConfirmarLembrete}
            onRetry={lastAction}
          />
        </div>
      </div>
    </div>
  );
}