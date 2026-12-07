import { PRIORIDADE_LABEL, STATUS_LABEL, type Projeto } from '../types';

export interface ItemCardProps {
  projeto: Projeto;
  onSelecionar: (projeto: Projeto) => void;
}

export function formatarPrazo(prazo: string): string {
  const [ano, mes, dia] = prazo.split('-').map(Number);
  if (!ano || !mes || !dia) return prazo;
  return new Date(ano, mes - 1, dia).toLocaleDateString('pt-BR');
}

export function ItemCard({ projeto, onSelecionar }: ItemCardProps) {
  return (
    <article className="card">
      <header className="card-cabecalho">
        <h3>{projeto.titulo}</h3>
        <span className={`badge badge-status-${projeto.status}`}>
          {STATUS_LABEL[projeto.status]}
        </span>
      </header>

      <p className="card-descricao">{projeto.descricao}</p>

      <dl className="card-meta">
        <div>
          <dt>Categoria</dt>
          <dd>{projeto.categoria}</dd>
        </div>
        <div>
          <dt>Responsável</dt>
          <dd>{projeto.responsavel}</dd>
        </div>
        <div>
          <dt>Prioridade</dt>
          <dd>{PRIORIDADE_LABEL[projeto.prioridade]}</dd>
        </div>
        <div>
          <dt>Prazo</dt>
          <dd>{formatarPrazo(projeto.prazo)}</dd>
        </div>
      </dl>

      <div className="progresso" aria-label={`Progresso: ${projeto.progresso}%`}>
        <div className="progresso-trilho" aria-hidden="true">
          <div
            className="progresso-preenchimento"
            style={{ width: `${projeto.progresso}%` }}
          />
        </div>
        <span>{projeto.progresso}%</span>
      </div>

      <button
        type="button"
        className="botao-primario"
        onClick={() => onSelecionar(projeto)}
        aria-label={`Ver detalhes de ${projeto.titulo}`}
      >
        Ver detalhes
      </button>
    </article>
  );
}
