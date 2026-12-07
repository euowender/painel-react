import { mockProjetos } from './data/mockProjetos';
import type { Prioridade, Projeto, StatusProjeto } from './types';

export interface FetchProjetosOptions {
  /** Atraso simulado em ms (apenas no mock/erro simulado). Use 0 em testes. */
  delayMs?: number;
  /** Força um erro para exercitar a tela de erro/retry. */
  simularErro?: boolean;
  /** Timeout da requisição à API real, em ms. Padrão: 10_000. */
  timeoutMs?: number;
}

function aguardar(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const STATUS_VALIDOS: ReadonlySet<string> = new Set<StatusProjeto>([
  'pendente',
  'em_andamento',
  'concluido',
]);
const PRIORIDADES_VALIDAS: ReadonlySet<string> = new Set<Prioridade>([
  'baixa',
  'media',
  'alta',
]);

function prazoValido(prazo: unknown): prazo is string {
  if (typeof prazo !== 'string') return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(prazo);
  if (!m) return false;
  const [ano, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const data = new Date(ano, mes - 1, dia);
  return (
    data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia
  );
}

/**
 * Valida em runtime a resposta da API real.
 *
 * Um cast `as Projeto[]` não protege a UI: um item sem `tags`, com status
 * desconhecido ou prazo inválido quebraria a renderização. Aqui qualquer
 * item fora do contrato vira um erro claro, que a interface exibe com a
 * opção "Tentar novamente".
 */
export function validarProjetos(dados: unknown): Projeto[] {
  if (!Array.isArray(dados)) {
    throw new Error('Resposta inesperada da API: esperado uma lista de projetos.');
  }

  const ids = new Set<number>();
  return dados.map((item, indice) => {
    const invalido = () => {
      throw new Error(
        `Resposta inesperada da API: o projeto no índice ${indice} está incompleto ou inválido.`,
      );
    };
    if (typeof item !== 'object' || item === null) invalido();
    const p = item as Record<string, unknown>;

    if (typeof p.id !== 'number' || !Number.isFinite(p.id)) invalido();
    if (ids.has(p.id as number)) invalido();
    ids.add(p.id as number);
    if (typeof p.titulo !== 'string' || p.titulo.trim() === '') invalido();
    if (typeof p.descricao !== 'string') invalido();
    if (typeof p.status !== 'string' || !STATUS_VALIDOS.has(p.status)) invalido();
    if (typeof p.categoria !== 'string' || p.categoria.trim() === '') invalido();
    if (typeof p.responsavel !== 'string') invalido();
    if (typeof p.prioridade !== 'string' || !PRIORIDADES_VALIDAS.has(p.prioridade)) {
      invalido();
    }
    if (!prazoValido(p.prazo)) invalido();
    if (
      typeof p.progresso !== 'number' ||
      !Number.isFinite(p.progresso) ||
      p.progresso < 0 ||
      p.progresso > 100
    ) {
      invalido();
    }
    if (!Array.isArray(p.tags) || p.tags.some((t) => typeof t !== 'string')) invalido();

    return {
      id: p.id as number,
      titulo: p.titulo as string,
      descricao: p.descricao as string,
      status: p.status as StatusProjeto,
      categoria: p.categoria as string,
      responsavel: p.responsavel as string,
      prioridade: p.prioridade as Prioridade,
      prazo: p.prazo as string,
      progresso: p.progresso as number,
      tags: [...(p.tags as string[])],
    };
  });
}

async function buscarDaApi(apiUrl: string, timeoutMs: number): Promise<Projeto[]> {
  const controlador = new AbortController();
  const timer = setTimeout(() => controlador.abort(), timeoutMs);
  let resposta: Response;
  try {
    resposta = await fetch(apiUrl, { signal: controlador.signal });
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') {
      throw new Error(
        `A API demorou demais para responder (timeout de ${Math.round(timeoutMs / 1000)}s).`,
      );
    }
    throw new Error('Não foi possível conectar à API. Verifique sua conexão.');
  } finally {
    clearTimeout(timer);
  }

  if (!resposta.ok) {
    throw new Error(`A API respondeu com status ${resposta.status}.`);
  }
  let dados: unknown;
  try {
    dados = await resposta.json();
  } catch {
    throw new Error('Resposta inesperada da API: o corpo não é JSON válido.');
  }
  return validarProjetos(dados);
}

/**
 * Camada de dados do painel.
 *
 * Por padrão usa o mock local determinístico (demo offline e testes estáveis).
 * Se `VITE_API_URL` estiver definida, busca da API real com timeout e
 * validação do payload; falhas viram erro para a UI oferecer
 * "Tentar novamente" — o mock continua disponível removendo a variável.
 * O atraso simulado (`delayMs`) só se aplica ao mock, nunca à API real.
 */
export async function fetchProjetos(
  options: FetchProjetosOptions = {},
): Promise<Projeto[]> {
  const { delayMs = 600, simularErro = false, timeoutMs = 10_000 } = options;

  const apiUrl = import.meta.env.VITE_API_URL as string | undefined;
  if (apiUrl && !simularErro) {
    return buscarDaApi(apiUrl, timeoutMs);
  }

  if (delayMs > 0) {
    await aguardar(delayMs);
  }

  if (simularErro) {
    throw new Error('Falha simulada ao carregar os projetos.');
  }

  // Retorna cópia para evitar mutação acidental do mock compartilhado.
  return mockProjetos.map((projeto) => ({ ...projeto, tags: [...projeto.tags] }));
}
