import { mockProjetos } from './data/mockProjetos';
import type { Projeto } from './types';

export interface FetchProjetosOptions {
  /** Atraso simulado em ms. Use 0 em testes. */
  delayMs?: number;
  /** Força um erro para exercitar a tela de erro/retry. */
  simularErro?: boolean;
}

function aguardar(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Camada de dados do painel.
 *
 * Por padrão usa o mock local determinístico (demo offline e testes estáveis).
 * Se `VITE_API_URL` estiver definida, tenta buscar da API real; em caso de
 * falha de rede, lança erro para a UI oferecer "Tentar novamente" — o mock
 * continua disponível removendo a variável.
 */
export async function fetchProjetos(
  options: FetchProjetosOptions = {},
): Promise<Projeto[]> {
  const { delayMs = 600, simularErro = false } = options;

  if (delayMs > 0) {
    await aguardar(delayMs);
  }

  if (simularErro) {
    throw new Error('Falha simulada ao carregar os projetos.');
  }

  const apiUrl = import.meta.env.VITE_API_URL as string | undefined;

  if (apiUrl) {
    const resposta = await fetch(apiUrl);
    if (!resposta.ok) {
      throw new Error(`A API respondeu com status ${resposta.status}.`);
    }
    const dados: unknown = await resposta.json();
    if (!Array.isArray(dados)) {
      throw new Error('Resposta inesperada da API: esperado uma lista.');
    }
    return dados as Projeto[];
  }

  // Retorna cópia para evitar mutação acidental do mock compartilhado.
  return mockProjetos.map((projeto) => ({ ...projeto, tags: [...projeto.tags] }));
}
