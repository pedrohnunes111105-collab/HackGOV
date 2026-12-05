
const DELAY_MS = 1100; // Simula latência de rede (~1.1s, atendendo S-08 < 2min)
const SESSION_DURATION_MS = 5 * 60 * 1000; // 5 minutos de sessão válida (S-09)

// Banco de dados simulado em memória (alinhado às entidades Java/SQL)
let mockSession = null;

let mockPedidos = [
  {
    id: 101,
    protocolo: 'HG-2026-8841',
    especialidade: 'Cardiologia',
    unidade: 'UBS Vila Mariana',
    status: 'AGUARDANDO_AGENDA',
    tempoEstimadoDias: 38,
    dataAgendada: null,
  },
  {
    id: 102,
    protocolo: 'HG-2026-9012',
    especialidade: 'Ortopedia',
    unidade: 'AMA/UBS Integrada Sé',
    status: 'AGENDADO',
    tempoEstimadoDias: 0,
    dataAgendada: '10/12/2026 às 14:30',
  },
];

// Helper para simular requisição HTTP com medição de SLA (S-08)
function simulateNetwork(callback) {
  const start = performance.now();
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        const data = callback();
        const elapsedSec = ((performance.now() - start) / 1000).toFixed(2);
        resolve({
          ok: true,
          status: 200,
          sla: `${elapsedSec}s (Meta < 120s)`,
          data,
        });
      } catch (err) {
        reject({
          ok: false,
          status: err.status || 400,
          message: err.message || 'Erro inesperado na comunicação com o servidor HackGov.',
        });
      }
    }, DELAY_MS);
  });
}

// S-09: Autenticar cidadão e iniciar sessão
export function autenticarCidadao({ nome, cpf }) {
  return simulateNetwork(() => {
    const cpfLimpo = cpf.replace(/\D/g, '');

    // Regra de teste para demonstrar falha de API
    if (cpfLimpo === '00000000000') {
      throw { status: 404, message: 'CPF não localizado na base do Cartão Nacional de Saúde (SUS).' };
    }

    mockSession = {
      token: `jwt-hackgov-${Date.now()}`,
      cidadao: {
        nome: nome.trim(),
        cpfMascarado: `***.${cpfLimpo.slice(3, 6)}.${cpfLimpo.slice(6, 9)}-**`,
      },
      expiresAt: Date.now() + SESSION_DURATION_MS,
    };

    return mockSession;
  });
}

// S-09: Verifica se a sessão ainda está ativa antes de operações sensíveis
function validarSessaoAtiva() {
  if (!mockSession || Date.now() > mockSession.expiresAt) {
    mockSession = null;
    throw {
      status: 401,
      message: 'Sua sessão expirou por segurança (LGPD). Faça login novamente para consultar seus dados.',
    };
  }
}

// Força expiração da sessão para teste da User Story S-09
export function expirarSessaoSimulada() {
  if (mockSession) {
    mockSession.expiresAt = Date.now() - 1000;
  }
}

// P1: Consultar status e fila dos pedidos
export function consultarPedidos() {
  return simulateNetwork(() => {
    validarSessaoAtiva();
    return [...mockPedidos];
  });
}

// Formulário / Chat: Abrir novo pedido médico
export function criarNovoPedido({ especialidade, observacao }) {
  return simulateNetwork(() => {
    validarSessaoAtiva();

    if (especialidade === 'ERRO_SIMULADO') {
      throw { status: 503, message: 'Serviço de regulação municipal temporariamente indisponível.' };
    }

    const novo = {
      id: Math.floor(Math.random() * 900) + 200,
      protocolo: `HG-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      especialidade,
      unidade: 'UBS Referência Regional',
      status: 'AGUARDANDO_AGENDA',
      tempoEstimadoDias: 24,
      observacao,
      dataAgendada: null,
    };

    mockPedidos = [novo, ...mockPedidos];
    return novo;
  });
}

// S-03 (P1): Buscar sugestão proativa de horário liberado
export function gerarSugestaoProativa() {
  return simulateNetwork(() => {
    validarSessaoAtiva();
    const pendente = mockPedidos.find((p) => p.status === 'AGUARDANDO_AGENDA');
    if (!pendente) {
      throw { status: 404, message: 'Você não possui pedidos aguardando vaga na fila no momento.' };
    }

    return {
      pedidoId: pendente.id,
      protocolo: pendente.protocolo,
      especialidade: pendente.especialidade,
      horarioSugerido: '06/12/2026 às 09:15',
      unidade: pendente.unidade,
      medico: 'Dra. Helena Costa',
    };
  });
}

// P0: Confirmar agendamento (com consentimento explícito)
export function confirmarAgendamento(pedidoId, horarioSugerido) {
  return simulateNetwork(() => {
    validarSessaoAtiva();
    mockPedidos = mockPedidos.map((p) =>
      p.id === pedidoId
        ? { ...p, status: 'AGENDADO', tempoEstimadoDias: 0, dataAgendada: horarioSugerido }
        : p
    );
    return mockPedidos.find((p) => p.id === pedidoId);
  });
}

// S-06 (P2): Confirmar presença via lembrete
export function confirmarPresencaLembrete() {
  return simulateNetwork(() => {
    validarSessaoAtiva();
    const agendado = mockPedidos.find((p) => p.status === 'AGENDADO');
    if (!agendado) {
      throw { status: 404, message: 'Nenhuma consulta agendada próxima para confirmar.' };
    }

    mockPedidos = mockPedidos.map((p) =>
      p.id === agendado.id ? { ...p, status: 'CONFIRMADO' } : p
    );
    return mockPedidos.find((p) => p.id === agendado.id);
  });
}