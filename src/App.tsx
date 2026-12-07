import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchProjetos } from './api';
import { BuscaFiltros } from './components/BuscaFiltros';
import { Detalhes } from './components/Detalhes';
import { Carregando, EstadoErro, EstadoVazio } from './components/EstadoVazio';
import { ListaItens } from './components/ListaItens';
import type { Ordenacao, Prioridade, Projeto, StatusProjeto } from './types';
import './App.css';

const PESO_PRIORIDADE: Record<Prioridade, number> = {
  alta: 0,
  media: 1,
  baixa: 2,
};

function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

export function filtrarEOrdenar(
  projetos: Projeto[],
  busca: string,
  status: StatusProjeto | 'todos',
  categoria: string,
  ordenacao: Ordenacao,
): Projeto[] {
  const termo = normalizar(busca.trim());

  const filtrados = projetos.filter((projeto) => {
    if (status !== 'todos' && projeto.status !== status) return false;
    if (categoria !== 'todas' && projeto.categoria !== categoria) return false;
    if (!termo) return true;

    const textoBuscavel = normalizar(
      [projeto.titulo, projeto.descricao, projeto.responsavel, projeto.categoria, ...projeto.tags].join(' '),
    );
    return textoBuscavel.includes(termo);
  });

  return [...filtrados].sort((a, b) => {
    switch (ordenacao) {
      case 'prazo':
        return a.prazo.localeCompare(b.prazo);
      case 'prioridade':
        return PESO_PRIORIDADE[a.prioridade] - PESO_PRIORIDADE[b.prioridade];
      case 'progresso':
        return b.progresso - a.progresso;
      case 'titulo':
      default:
        return a.titulo.localeCompare(b.titulo, 'pt-BR');
    }
  });
}

export default function App() {
  const [projetos, setProjetos] = useState<Projeto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [busca, setBusca] = useState('');
  const [status, setStatus] = useState<StatusProjeto | 'todos'>('todos');
  const [categoria, setCategoria] = useState('todas');
  const [ordenacao, setOrdenacao] = useState<Ordenacao>('titulo');
  const [selecionado, setSelecionado] = useState<Projeto | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const dados = await fetchProjetos();
      setProjetos(dados);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado ao carregar.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const categorias = useMemo(
    () => Array.from(new Set(projetos.map((p) => p.categoria))).sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [projetos],
  );

  const resultados = useMemo(
    () => filtrarEOrdenar(projetos, busca, status, categoria, ordenacao),
    [projetos, busca, status, categoria, ordenacao],
  );

  const limparFiltros = useCallback(() => {
    setBusca('');
    setStatus('todos');
    setCategoria('todas');
    setOrdenacao('titulo');
  }, []);

  return (
    <main className="app">
      <header className="cabecalho">
        <h1>Painel de Projetos de TI</h1>
        <p>
          Consulte projetos de suporte, infraestrutura e redes com busca,
          filtros por status e categoria, e ordenação.
        </p>
      </header>

      <BuscaFiltros
        busca={busca}
        onBuscaChange={setBusca}
        status={status}
        onStatusChange={setStatus}
        categoria={categoria}
        onCategoriaChange={setCategoria}
        categorias={categorias}
        ordenacao={ordenacao}
        onOrdenacaoChange={setOrdenacao}
        totalResultados={resultados.length}
        onLimpar={limparFiltros}
      />

      {carregando ? (
        <Carregando />
      ) : erro ? (
        <EstadoErro mensagem={erro} onTentarNovamente={() => void carregar()} />
      ) : resultados.length === 0 ? (
        <EstadoVazio onLimpar={limparFiltros} />
      ) : (
        <ListaItens projetos={resultados} onSelecionar={setSelecionado} />
      )}

      {selecionado && (
        <Detalhes projeto={selecionado} onFechar={() => setSelecionado(null)} />
      )}

      <footer className="rodape">
        <p>Dados locais de demonstração (mock). Defina VITE_API_URL para usar uma API real.</p>
      </footer>
    </main>
  );
}
