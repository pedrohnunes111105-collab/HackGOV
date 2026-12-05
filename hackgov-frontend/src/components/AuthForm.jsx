import { useState } from 'react';
import { Lock, AlertCircle, Loader2, ArrowRight } from 'lucide-react';

export function AuthForm({ onAuthenticate, loading, apiError }) {
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  function formatarCpf(valor) {
    const nums = valor.replace(/\D/g, '').slice(0, 11);
    return nums
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errors = {};

    if (nome.trim().length < 3) {
      errors.nome = 'Informe seu nome completo (mínimo 3 caracteres).';
    }

    const cpfNumeros = cpf.replace(/\D/g, '');
    if (cpfNumeros.length !== 11) {
      errors.cpf = 'O CPF deve conter exatamente 11 dígitos.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length === 0) {
      onAuthenticate({ nome, cpf });
    }
  }

  return (
    <div className="p-5 bg-white/95 backdrop-blur rounded-2xl shadow-md border border-slate-200 m-4">
      <div className="flex items-center gap-2.5 text-emerald-700 font-semibold text-sm mb-1">
        <Lock className="w-4 h-4" />
        <span>Autenticação do Cidadão (S-09)</span>
      </div>
      <p className="text-xs text-slate-500 mb-4">
        Identifique-se para proteger seus dados médicos (LGPD) e iniciar o atendimento.
      </p>

      {apiError && (
        <div className="mb-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 flex items-start gap-2 text-xs text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Nome Completo</label>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: Maria Oliveira"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          {fieldErrors.nome && <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.nome}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">CPF</label>
          <input
            type="text"
            value={cpf}
            onChange={(e) => setCpf(formatarCpf(e.target.value))}
            placeholder="000.000.000-00"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          {fieldErrors.cpf && <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.cpf}</p>}
          <p className="text-[10px] text-slate-400 mt-1">
            Dica: digite <code className="text-slate-600">000.000.000-00</code> para testar erro 404.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Validando no SUS...</span>
            </>
          ) : (
            <>
              <span>Iniciar Atendimento</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}