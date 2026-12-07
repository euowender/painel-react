import type { Ordenacao, StatusProjeto } from '../types';

export interface BuscaFiltrosProps {
  busca: string;
  onBuscaChange: (valor: string) => void;
  status: StatusProjeto | 'todos';
  onStatusChange: (valor: StatusProjeto | 'todos') => void;
  categoria: string;
  onCategoriaChange: (valor: string) => void;
  categorias: string[];
  ordenacao: Ordenacao;
  onOrdenacaoChange: (valor: Ordenacao) => void;
  totalResultados: number;
  onLimpar: () => void;
}

export function BuscaFiltros({
  busca,
  onBuscaChange,
  status,
  onStatusChange,
  categoria,
  onCategoriaChange,
  categorias,
  ordenacao,
  onOrdenacaoChange,
  totalResultados,
  onLimpar,
}: BuscaFiltrosProps) {
  return (
    <section className="filtros" aria-label="Busca e filtros">
      <div className="campo campo-busca">
        <label htmlFor="busca">Buscar projetos</label>
        <input
          id="busca"
          type="search"
          value={busca}
          onChange={(event) => onBuscaChange(event.target.value)}
          placeholder="Ex.: backup, redes, PowerShell…"
          autoComplete="off"
        />
      </div>

      <div className="campo">
        <label htmlFor="filtro-status">Status</label>
        <select
          id="filtro-status"
          value={status}
          onChange={(event) =>
            onStatusChange(event.target.value as StatusProjeto | 'todos')
          }
        >
          <option value="todos">Todos</option>
          <option value="pendente">Pendente</option>
          <option value="em_andamento">Em andamento</option>
          <option value="concluido">Concluído</option>
        </select>
      </div>

      <div className="campo">
        <label htmlFor="filtro-categoria">Categoria</label>
        <select
          id="filtro-categoria"
          value={categoria}
          onChange={(event) => onCategoriaChange(event.target.value)}
        >
          <option value="todas">Todas</option>
          {categorias.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="campo">
        <label htmlFor="ordenacao">Ordenar por</label>
        <select
          id="ordenacao"
          value={ordenacao}
          onChange={(event) => onOrdenacaoChange(event.target.value as Ordenacao)}
        >
          <option value="titulo">Título</option>
          <option value="prazo">Prazo</option>
          <option value="prioridade">Prioridade</option>
          <option value="progresso">Progresso</option>
        </select>
      </div>

      <button type="button" className="botao-secundario" onClick={onLimpar}>
        Limpar filtros
      </button>

      <p className="resumo-resultados" aria-live="polite" role="status">
        {totalResultados === 1
          ? '1 projeto encontrado'
          : `${totalResultados} projetos encontrados`}
      </p>
    </section>
  );
}
