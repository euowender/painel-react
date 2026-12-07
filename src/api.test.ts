import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchProjetos, validarProjetos } from './api';
import { filtrarEOrdenar } from './App';
import { formatarPrazo } from './components/ItemCard';
import { mockProjetos } from './data/mockProjetos';
import type { Projeto } from './types';

describe('fetchProjetos (mock local)', () => {
  it('retorna os projetos mock sem atraso quando delayMs é 0', async () => {
    const projetos = await fetchProjetos({ delayMs: 0 });
    expect(projetos).toHaveLength(mockProjetos.length);
    expect(projetos[0].titulo).toBe(mockProjetos[0].titulo);
  });

  it('lança erro quando simularErro está ativo', async () => {
    await expect(fetchProjetos({ delayMs: 0, simularErro: true })).rejects.toThrow(
      /falha simulada/i,
    );
  });
});

describe('fetchProjetos (API real via VITE_API_URL)', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('busca, valida e retorna os projetos da API', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.exemplo.test/projetos');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => mockProjetos,
      })),
    );
    const projetos = await fetchProjetos({ delayMs: 0 });
    expect(projetos).toHaveLength(mockProjetos.length);
    expect(projetos[0].titulo).toBe(mockProjetos[0].titulo);
  });

  it('status HTTP de erro vira mensagem clara', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.exemplo.test/projetos');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 503, json: async () => ({}) })),
    );
    await expect(fetchProjetos({ delayMs: 0 })).rejects.toThrow(/status 503/);
  });

  it('falha de rede vira mensagem clara (não o erro cru do fetch)', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.exemplo.test/projetos');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      }),
    );
    await expect(fetchProjetos({ delayMs: 0 })).rejects.toThrow(/conectar à API/i);
  });

  it('payload fora do contrato é rejeitado em vez de quebrar a UI', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.exemplo.test/projetos');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => [{ id: 1, titulo: 'Incompleto' }],
      })),
    );
    await expect(fetchProjetos({ delayMs: 0 })).rejects.toThrow(/incompleto ou inválido/i);
  });
});

describe('validarProjetos', () => {
  const valido: Projeto = { ...mockProjetos[0] };

  it('aceita uma lista válida', () => {
    expect(validarProjetos([valido])).toEqual([valido]);
  });

  it('rejeita resposta que não é lista', () => {
    expect(() => validarProjetos({ projetos: [] })).toThrow(/esperado uma lista/i);
  });

  it('rejeita ids duplicados, prazo inexistente e progresso fora de 0–100', () => {
    expect(() => validarProjetos([valido, valido])).toThrow(/inválido/i);
    expect(() => validarProjetos([{ ...valido, prazo: '2026-02-30' }])).toThrow(/inválido/i);
    expect(() => validarProjetos([{ ...valido, progresso: 150 }])).toThrow(/inválido/i);
    expect(() => validarProjetos([{ ...valido, status: 'arquivado' }])).toThrow(/inválido/i);
    expect(() => validarProjetos([{ ...valido, tags: 'windows' }])).toThrow(/inválido/i);
  });
});

describe('filtrarEOrdenar', () => {
  it('busca sem diferenciar acentos', () => {
    const resultado = filtrarEOrdenar(mockProjetos, 'migracao', 'todos', 'todas', 'titulo');
    expect(resultado.map((p) => p.titulo)).toContain(
      'Migração de estações para Windows 11',
    );
  });

  it('busca com vários termos exige todos os termos (AND)', () => {
    const resultado = filtrarEOrdenar(
      mockProjetos,
      'windows suporte',
      'todos',
      'todas',
      'titulo',
    );
    expect(resultado.map((p) => p.titulo)).toContain(
      'Migração de estações para Windows 11',
    );

    const nenhum = filtrarEOrdenar(
      mockProjetos,
      'windows termo-inexistente',
      'todos',
      'todas',
      'titulo',
    );
    expect(nenhum).toEqual([]);
  });

  it('ordena por prazo do mais próximo para o mais distante', () => {
    const resultado = filtrarEOrdenar(mockProjetos, '', 'todos', 'todas', 'prazo');
    const prazos = resultado.map((p) => p.prazo);
    expect(prazos).toEqual([...prazos].sort());
  });

  it('desempata ordenações pelo título (resultado determinístico)', () => {
    const base: Projeto = { ...mockProjetos[0], prioridade: 'alta', progresso: 50 };
    const projetos: Projeto[] = [
      { ...base, id: 1, titulo: 'Zulu' },
      { ...base, id: 2, titulo: 'Alfa' },
    ];
    const porPrioridade = filtrarEOrdenar(projetos, '', 'todos', 'todas', 'prioridade');
    expect(porPrioridade.map((p) => p.titulo)).toEqual(['Alfa', 'Zulu']);
    const porProgresso = filtrarEOrdenar(projetos, '', 'todos', 'todas', 'progresso');
    expect(porProgresso.map((p) => p.titulo)).toEqual(['Alfa', 'Zulu']);
  });
});

describe('formatarPrazo', () => {
  it('formata datas válidas em pt-BR', () => {
    expect(formatarPrazo('2026-12-20')).toBe('20/12/2026');
  });

  it('não "corrige" datas inexistentes: devolve o texto original', () => {
    expect(formatarPrazo('2026-02-30')).toBe('2026-02-30');
    expect(formatarPrazo('sem-data')).toBe('sem-data');
  });
});
