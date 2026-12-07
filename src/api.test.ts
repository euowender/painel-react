import { describe, expect, it } from 'vitest';
import { fetchProjetos } from './api';
import { filtrarEOrdenar } from './App';
import { mockProjetos } from './data/mockProjetos';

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

describe('filtrarEOrdenar', () => {
  it('busca sem diferenciar acentos', () => {
    const resultado = filtrarEOrdenar(mockProjetos, 'migracao', 'todos', 'todas', 'titulo');
    expect(resultado.map((p) => p.titulo)).toContain(
      'Migração de estações para Windows 11',
    );
  });

  it('ordena por prazo do mais próximo para o mais distante', () => {
    const resultado = filtrarEOrdenar(mockProjetos, '', 'todos', 'todas', 'prazo');
    const prazos = resultado.map((p) => p.prazo);
    expect(prazos).toEqual([...prazos].sort());
  });
});
