import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

function compararTitulo(a: Projeto, b: Projeto): number {
  return a.titulo.localeCompare(b.titulo, 'pt-BR');
}

export function filtrarEOrdenar(
  projetos: Projeto[],
  busca: string,
  status: StatusProjeto | 'todos',
  categoria: string,
  ordenacao: Ordenacao,
): Projeto[] {
  // Busca por termos: "windows suporte" exige os dois termos (em qualquer
  // campo), em vez de procurar a frase inteira como substring.
  const termos = normalizar(busca).split(/\s+/).filter(Boolean);

  const filtrados = projetos.filter((projeto) => {
    if (status !== 'todos' && projeto.status !== status) return false;
    if (categoria !== 'todas' && projeto.categoria !== categoria) return false;
    if (termos.length === 0) return true;

    const textoBuscavel = normalizar(
      [projeto.titulo, projeto.descricao, projeto.responsavel, projeto.categoria, ...projeto.tags].join(' '),
    );
    return termos.every((termo) => textoBuscavel.includes(termo));
  });

  return [...filtrados].sort((a, b) => {
    switch (ordenacao) {
      case 'prazo':
        return a.prazo.localeCompare(b.prazo) || compararTitulo(a, b);
      case 'prioridade':
        return (
          PESO_PRIORIDADE[a.prioridade] - PESO_PRIORIDADE[b.prioridade] ||
          compararTitulo(a, b)
        );
      case 'progresso':
        return b.progresso - a.progresso || compararTitulo(a, b);
      case 'titulo':
      default:
        return compararTitulo(a, b);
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

  // Evita que uma resposta antiga sobrescreva uma mais nova (ex.: cliques
  // repetidos em "Tentar novamente") e ignora respostas após desmontar.
  const requisicaoAtual = useRef(0);

  const carregar = useCallback(async () => {
    const idRequisicao = ++requisicaoAtual.current;
    setCarregando(true);
    setErro(null);
    try {
      const dados = await fetchProjetos();
      if (requisicaoAtual.current !== idRequisicao) return;
      setProjetos(dados);
    } catch (e) {
      if (requisicaoAtual.current !== idRequisicao) return;
      setErro(e instanceof Error ? e.message : 'Erro inesperado ao carregar.');
    } finally {
      if (requisicaoAtual.current === idRequisicao) {
        setCarregando(false);
      }
    }
  }, []);

  useEffect(() => {
    void carregar();
    return () => {
      requisicaoAtual.current++;
    };
  }, [carregar]);

  const categorias = useMemo(
    () => Array.from(new Set(projetos.map((p) => p.categoria))).sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [projetos],
  );

  // Se os dados recarregarem sem a categoria selecionada, volta para "todas"
  // (senão o <select> ficaria com um valor que não existe nas opções).
  useEffect(() => {
    if (categoria !== 'todas' && categorias.length > 0 && !categorias.includes(categoria)) {
      setCategoria('todas');
    }
  }, [categoria, categorias]);

  const resultados = useMemo(
    () => filtrarEOrdenar(projetos, busca, status, categoria, ordenacao),
    [projetos, busca, status, categoria, ordenacao],
  );

  // "Limpar filtros" limpa busca/status/categoria; a ordenação é uma
  // preferência de exibição e é mantida.
  const limparFiltros = useCallback(() => {
    setBusca('');
    setStatus('todos');
    setCategoria('todas');
  }, []);

  const fecharDetalhes = useCallback(() => setSelecionado(null), []);

  const usaApiReal = Boolean(import.meta.env.VITE_API_URL);

  return (
    <main className="app">
      <a className="skip-link" href="#resultados">
        Pular para os resultados
      </a>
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

      <section id="resultados" aria-label="Resultados" tabIndex={-1}>
        {carregando ? (
          <Carregando />
        ) : erro ? (
          <EstadoErro mensagem={erro} onTentarNovamente={() => void carregar()} />
        ) : resultados.length === 0 ? (
          <EstadoVazio onLimpar={limparFiltros} semDados={projetos.length === 0} />
        ) : (
          <ListaItens projetos={resultados} onSelecionar={setSelecionado} />
        )}
      </section>

      {selecionado && (
        <Detalhes projeto={selecionado} onFechar={fecharDetalhes} />
      )}

      <footer className="rodape">
        <p>
          {usaApiReal
            ? 'Dados carregados da API configurada em VITE_API_URL.'
            : 'Dados locais de demonstração (mock). Defina VITE_API_URL para usar uma API real.'}
        </p>
      </footer>
    </main>
  );
}
